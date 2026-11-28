import Phaser from 'phaser';
import { CROSSING_BALANCE as B } from '../config/balance';
import { CROSSING_THEME as T, INPUT_HINT_THEME } from '../config/theme';
import { SoundManager } from '../systems/SoundManager';
import { GamepadManager } from '../systems/GamepadManager';
import {
  isInZone,
  mashStep,
  meterPeriodMs,
  meterPosition,
  meterZone,
  rockOffset,
  type MeterZone,
} from '../systems/crossingLogic';
import { SkipButton, isTouchDevice } from '../ui/SkipButton';
import { InputHint } from '../ui/InputHint';

const ART_DIR = 'assets/sprites/crossing';
/**
 * Sprites (arte em art-source/novos/capitulo2-travessia/). `foot`/`hands`: ponto da arte (px)
 * que encosta na pedra, para ela pisar ou se pendurar certinho. Trocou a arte? Ajuste aqui.
 */
const NIXY = {
  idle: { key: 'crossing-nixy-idle', file: 'nixy-idle.png', anchor: { x: 21, y: 46 } },
  jump: { key: 'crossing-nixy-jump', file: 'nixy-jump.png', anchor: { x: 24, y: 41 } },
  hang: { key: 'crossing-nixy-hang', file: 'nixy-hang.png', anchor: { x: 27, y: 3 } },
} as const;
const ROCKS = [
  { key: 'crossing-rock-1', file: 'rock-1.png', surfaceY: 6 },
  { key: 'crossing-rock-2', file: 'rock-2.png', surfaceY: 4 },
] as const;
const ART_SIZE = 48;
const ROCK_ART = { w: 64, h: 48, edgeInset: 6 } as const;
/** Fundo provisório (imagem das pedras da cena) até chegar a arte própria do minigame. */
const BACKGROUND = { key: 'crossing-bg', file: 'assets/scenes/chapter2/IntroChap2_2.jpg' } as const;

const SCALE = { nixy: 3, rock: 4 } as const;
/** Altura do arco do pulo (px de tela). */
const ARC = { jump: 130, short: 70 } as const;
/** Onde a Nixy fica na tela: um pouco à esquerda e abaixo do meio, para ver a próxima pedra. */
const CAMERA_OFFSET = { x: -0.14, y: 0.12, lerp: 0.07 } as const;
const BAR = { desktop: { w: 560, h: 26, y: 120 }, touch: { w: 760, h: 40, y: 170 } } as const;
const BREATH = { scaleY: 0.965, ms: 900 } as const;
const FADE_MS = 700;

type Phase = 'intro' | 'aim' | 'air' | 'hang' | 'climb' | 'done';
type NixyPose = keyof typeof NIXY;

export interface CrossingData {
  chapter: number;
}

/**
 * Travessia das pedras flutuantes (entre a cena de abertura e a narração do Capítulo 2).
 * Apertar com o marcador dentro da faixa = pulo certo para a próxima pedra. Errou: ela cai na
 * beirada e o jogador aperta rápido para subir. Sem derrota. Toque, teclado e controle.
 */
export class CrossingScene extends Phaser.Scene {
  private chapter = 2;
  private phase: Phase = 'intro';
  private jumpIndex = 0;
  private rocks: { x: number; y: number; sprite: Phaser.GameObjects.Image }[] = [];
  private nixy!: Phaser.GameObjects.Image;
  private breath?: Phaser.Tweens.Tween;
  private bar!: { w: number; h: number; y: number };
  private hud!: Phaser.GameObjects.Container;
  private barGfx!: Phaser.GameObjects.Graphics;
  private cursor!: Phaser.GameObjects.Rectangle;
  private jumpHint!: InputHint;
  private climbHint!: InputHint;
  private skipButton!: SkipButton;
  private zone: MeterZone = { from: 0, to: 0 };
  private meterStart = 0;
  private grip = 0;
  private pendingPresses = 0;

  constructor() {
    super('CrossingScene');
  }

  init(data: CrossingData): void {
    this.chapter = data?.chapter ?? 2;
    this.phase = 'intro';
    this.jumpIndex = 0;
    this.rocks = [];
    this.breath = undefined;
    this.grip = 0;
    this.pendingPresses = 0;
  }

  preload(): void {
    for (const a of [...Object.values(NIXY), ...ROCKS]) {
      if (!this.textures.exists(a.key)) this.load.image(a.key, `${ART_DIR}/${a.file}`);
    }
    if (!this.textures.exists(BACKGROUND.key)) this.load.image(BACKGROUND.key, BACKGROUND.file);
  }

  create(): void {
    const { width, height } = this.scale;
    const touch = isTouchDevice(this);
    this.bar = touch ? BAR.touch : BAR.desktop;
    SoundManager.getInstance().setScene(this);
    SoundManager.getInstance().playChapter2CrossingMusic();

    this.createBackground();
    this.createRocks();
    this.nixy = this.add.image(this.rocks[0].x, this.rocks[0].y, NIXY.idle.key).setScale(SCALE.nixy).setDepth(20);
    this.setPose('idle');

    const cam = this.cameras.main;
    cam.setRoundPixels(true);
    cam.startFollow(this.nixy, true, CAMERA_OFFSET.lerp, CAMERA_OFFSET.lerp);
    cam.setFollowOffset(CAMERA_OFFSET.x * width, CAMERA_OFFSET.y * height);
    cam.centerOn(this.nixy.x - CAMERA_OFFSET.x * width, this.nixy.y - CAMERA_OFFSET.y * height);

    this.createHud(touch);
    this.skipButton = new SkipButton(this, 'PULAR', () => this.finish(250), 200);
    this.setupInput();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

    cam.fadeIn(FADE_MS, 0, 0, 0);
    this.time.delayedCall(FADE_MS, () => this.startAim());
  }

  update(time: number, delta: number): void {
    if (this.phase === 'done') return;
    const nav = GamepadManager.getInstance().getMenuNavigation(this);
    if (nav.confirm) this.press();
    else if (nav.cancel) this.finish(250);

    if (this.phase === 'aim') {
      const pos = meterPosition(time - this.meterStart, meterPeriodMs(B, this.jumpIndex));
      this.cursor.setX(-this.bar.w / 2 + pos * this.bar.w);
    } else if (this.phase === 'hang') {
      this.grip = mashStep(this.grip, this.pendingPresses, delta, B);
      this.pendingPresses = 0;
      this.drawGrip();
      if (this.grip >= 1) this.climb();
    }
  }

  // --- Montagem -------------------------------------------------------------------------------

  private createBackground(): void {
    const { width, height } = this.scale;
    const bg = this.add.image(width / 2, height / 2, BACKGROUND.key).setScrollFactor(0).setDepth(0);
    bg.setScale(Math.max(width / bg.width, height / bg.height) * 1.08);
    this.add.rectangle(width / 2, height / 2, width, height, T.shade, T.shadeAlpha).setScrollFactor(0).setDepth(1);
    // Respiração lenta do fundo, como nas cenas
    this.tweens.add({ targets: bg, scale: bg.scale * 1.03, duration: 9000, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** Pedras em escada (sempre à direita e mais alta), alternando as duas artes. */
  private createRocks(): void {
    let x = 0;
    let y = 0;
    for (let i = 0; i <= B.jumps; i++) {
      if (i > 0) {
        const o = rockOffset(i - 1);
        x += o.dx;
        y += o.dy;
      }
      const art = ROCKS[i % ROCKS.length];
      const sprite = this.add
        .image(x, y, art.key)
        .setOrigin(0.5, art.surfaceY / ROCK_ART.h)
        .setScale(SCALE.rock)
        .setFlipX(i % 4 >= 2)
        .setDepth(10);
      this.rocks.push({ x, y, sprite });
    }
  }

  private createHud(touch: boolean): void {
    const { width, height } = this.scale;
    this.hud = this.add.container(width / 2, height - this.bar.y).setScrollFactor(0).setDepth(100);
    this.barGfx = this.add.graphics();
    this.cursor = this.add.rectangle(0, 0, touch ? 10 : 7, this.bar.h + 18, T.cursor, 1);
    const hintOpts = {
      glyphHeight: touch ? 48 : 30,
      fontSize: touch ? 26 : 16,
      color: INPUT_HINT_THEME.prompt,
      align: 'center' as const,
    };
    const hintY = this.bar.h / 2 + (touch ? 44 : 30);
    this.jumpHint = new InputHint(this, 0, hintY, ['advance', { text: 'SALTAR' }], hintOpts);
    this.climbHint = new InputHint(this, 0, hintY, ['advance', { text: 'APERTE RÁPIDO PARA SUBIR!' }], hintOpts);
    this.tweens.add({ targets: this.climbHint.container, scale: 1.08, duration: 160, yoyo: true, repeat: -1 });
    this.hud.add([this.barGfx, this.cursor, this.jumpHint.container, this.climbHint.container]);
    this.hud.setVisible(false);
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.skipButton.containsPointer(pointer)) return;
      this.press();
    });
    const kb = this.input.keyboard;
    if (!kb) return;
    const K = Phaser.Input.Keyboard.KeyCodes;
    for (const code of [K.SPACE, K.ENTER, K.E, K.W, K.UP]) kb.addKey(code).on('down', () => this.press());
    kb.addKey(K.ESC).on('down', () => this.finish(250));
  }

  // --- Pulo -----------------------------------------------------------------------------------

  private startAim(): void {
    if (this.phase === 'done') return;
    this.phase = 'aim';
    this.zone = meterZone(B, this.jumpIndex);
    this.meterStart = this.time.now;
    this.drawMeter(T.zone);
    this.cursor.setVisible(true);
    this.jumpHint.container.setVisible(true);
    this.climbHint.container.setVisible(false);
    this.hud.setVisible(true);
  }

  private press(): void {
    if (this.phase === 'aim') this.jump();
    else if (this.phase === 'hang') {
      this.pendingPresses++;
      SoundManager.getInstance().playMenuHover();
      // Um puxãozinho a cada aperto
      this.tweens.add({ targets: this.nixy, y: this.nixy.y - 4, duration: 60, yoyo: true });
    }
  }

  private jump(): void {
    const pos = meterPosition(this.time.now - this.meterStart, meterPeriodMs(B, this.jumpIndex));
    const hit = isInZone(pos, this.zone);
    const target = this.rocks[this.jumpIndex + 1];
    this.phase = 'air';
    this.drawMeter(hit ? T.zoneHit : T.missFlash);
    this.cursor.setVisible(false);
    this.jumpHint.container.setVisible(false);
    SoundManager.getInstance().playDash();
    this.setPose('jump');

    if (hit) {
      this.arcTo(target.x, target.y, ARC.jump, B.jumpMs, () => this.land());
      return;
    }
    // Pulo curto: as mãos alcançam só a beirada da pedra
    const half = (ROCK_ART.w / 2 - ROCK_ART.edgeInset) * SCALE.rock;
    this.arcTo(target.x - half, target.y + 2 * SCALE.rock, ARC.short, B.shortJumpMs, () => this.hangOn(), 'hang');
  }

  /** Arco de (x atual) até (x, y). `poseAtEnd`: troca de pose um pouco antes de chegar. */
  private arcTo(x: number, y: number, height: number, ms: number, onDone: () => void, poseAtEnd?: NixyPose): void {
    const sx = this.nixy.x;
    const sy = this.nixy.y;
    const t = { v: 0 };
    let swapped = false;
    this.tweens.add({
      targets: t,
      v: 1,
      duration: ms,
      ease: 'Linear',
      onUpdate: () => {
        this.nixy.setPosition(Phaser.Math.Linear(sx, x, t.v), Phaser.Math.Linear(sy, y, t.v) - height * 4 * t.v * (1 - t.v));
        if (poseAtEnd && !swapped && t.v > 0.8) {
          swapped = true;
          this.setPose(poseAtEnd);
        }
      },
      onComplete: onDone,
    });
  }

  private land(): void {
    this.jumpIndex++;
    this.setPose('idle');
    SoundManager.getInstance().playGemCollect();
    if (this.jumpIndex >= B.jumps) {
      this.arrive();
      return;
    }
    this.hud.setVisible(false);
    this.time.delayedCall(B.landPauseMs, () => this.startAim());
  }

  // --- Pendurada ------------------------------------------------------------------------------

  private hangOn(): void {
    this.phase = 'hang';
    this.setPose('hang');
    SoundManager.getInstance().playPlayerHurt();
    this.cameras.main.shake(160, 0.006);
    this.grip = 0;
    this.pendingPresses = 0;
    this.cursor.setVisible(false);
    this.jumpHint.container.setVisible(false);
    this.climbHint.container.setVisible(true);
    this.drawGrip();
  }

  private climb(): void {
    this.phase = 'climb';
    this.hud.setVisible(false);
    const target = this.rocks[this.jumpIndex + 1];
    this.setPose('jump');
    SoundManager.getInstance().playDash();
    this.arcTo(target.x, target.y, ARC.short, B.climbMs, () => this.land());
  }

  // --- Fim ------------------------------------------------------------------------------------

  /** Última pedra: um respiro olhando para cima e segue para a narração. */
  private arrive(): void {
    this.phase = 'done';
    this.hud.setVisible(false);
    this.skipButton.setVisible(false);
    SoundManager.getInstance().playStampImpact();
    this.cameras.main.stopFollow();
    this.cameras.main.pan(this.nixy.x, this.nixy.y - this.scale.height * 0.35, 1600, 'Sine.easeInOut');
    this.time.delayedCall(1700, () => this.finish(FADE_MS * 1.5, true));
  }

  private finish(fadeMs: number, fromArrive = false): void {
    if (this.phase === 'done' && !fromArrive) return;
    if (!fromArrive) SoundManager.getInstance().playMenuClick();
    this.phase = 'done';
    this.hud?.setVisible(false);
    this.skipButton.setVisible(false);
    this.cameras.main.fadeOut(fadeMs, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('ChapterIntroScene', { chapter: this.chapter, part: 'narration' });
    });
  }

  // --- Desenho --------------------------------------------------------------------------------

  /** Barra do pulo: trilho, contorno e a faixa certa (sem placa escura em volta). */
  private drawMeter(zoneColor: number): void {
    const { w, h } = this.bar;
    const g = this.barGfx;
    g.clear();
    g.fillStyle(T.barTrack, T.barTrackAlpha);
    g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle(zoneColor, T.zoneAlpha);
    g.fillRect(-w / 2 + this.zone.from * w, -h / 2, (this.zone.to - this.zone.from) * w, h);
    g.lineStyle(3, T.barEdge, 1);
    g.strokeRect(-w / 2, -h / 2, w, h);
  }

  /** Barra de escalada: enche conforme o jogador aperta. */
  private drawGrip(): void {
    const { w, h } = this.bar;
    const g = this.barGfx;
    g.clear();
    g.fillStyle(T.barTrack, T.barTrackAlpha);
    g.fillRect(-w / 2, -h / 2, w, h);
    g.fillStyle(T.gripFill, 1);
    g.fillRect(-w / 2, -h / 2, this.grip * w, h);
    g.lineStyle(3, T.barEdge, 1);
    g.strokeRect(-w / 2, -h / 2, w, h);
  }

  /** Troca a pose e o ponto de apoio (pés na pedra, ou mãos na beirada). */
  private setPose(pose: NixyPose): void {
    const art = NIXY[pose];
    this.nixy.setTexture(art.key).setOrigin(art.anchor.x / ART_SIZE, art.anchor.y / ART_SIZE);
    this.breath?.stop();
    this.breath = undefined;
    this.nixy.setScale(SCALE.nixy);
    if (pose === 'idle') {
      // Respirando: encolhe 1 pixel e volta, com os pés parados na pedra
      this.breath = this.tweens.add({
        targets: this.nixy,
        scaleY: SCALE.nixy * BREATH.scaleY,
        duration: BREATH.ms,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  private cleanup(): void {
    this.input.removeAllListeners();
    this.input.keyboard?.removeAllKeys(true);
    this.time.removeAllEvents();
    for (const a of [...Object.values(NIXY), ...ROCKS, BACKGROUND]) {
      if (this.textures.exists(a.key)) this.textures.remove(a.key);
    }
  }
}
