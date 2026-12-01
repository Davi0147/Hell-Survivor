import Phaser from 'phaser';
import { CROSSING_BALANCE as B } from '../config/balance';
import { CROSSING_THEME as T, INPUT_HINT_THEME } from '../config/theme';
import { CROSSING_TEXT as TXT } from '../config/dialogues';
import { SoundManager } from '../systems/SoundManager';
import { GamepadManager } from '../systems/GamepadManager';
import {
  hangTimeLeft,
  hangTimedOut,
  isInZone,
  mashStep,
  meterPeriodMs,
  meterPosition,
  meterZone,
  rockOffset,
  type MeterZone,
} from '../systems/crossingLogic';
import { isTouchDevice, SkipButton } from '../ui/SkipButton';
import { isMinigameCleared, markMinigameCleared } from '../systems/minigameProgress';
import { InputHint } from '../ui/InputHint';

const ART_DIR = 'assets/sprites/crossing';
const PIXEL_FONT = "'Silkscreen', 'Press Start 2P', monospace";
/**
 * Sprites de 16 px desenhados pelo dono (fonte em art-source/novos/capitulo2-travessia/v3-dono/).
 * `anchor`: ponto da arte (px) que encosta na pedra: os pés, ou as mãos quando pendurada.
 */
const ART = 16;
const NIXY = {
  idle: { key: 'crossing-nixy-idle', file: 'nixy-idle.png', anchor: { x: 9, y: 16 } },
  jump: { key: 'crossing-nixy-jump', file: 'nixy-jump.png', anchor: { x: 8, y: 16 } },
  hang: { key: 'crossing-nixy-hang', file: 'nixy-hang.png', anchor: { x: 12, y: 6 } },
} as const;
/** Pedra: topo onde ela pisa (linha da arte) e a primeira coluna da beirada esquerda. */
const ROCK = { key: 'crossing-rock', file: 'rock.png', surfaceY: 6, leftEdgeX: 1 } as const;
const BACKGROUND = { key: 'crossing-bg', file: `${ART_DIR}/background.jpg` } as const;
const TITLE = { key: 'crossing-title', file: `${ART_DIR}/title.png` } as const;

const SCALE = { nixy: 8, rock: 12 } as const;
/** Altura do arco do pulo (px de tela). */
const ARC = { jump: 130, short: 70 } as const;
/** Onde a Nixy fica na tela: um pouco à esquerda e abaixo do meio, para ver a próxima pedra. */
const CAMERA_OFFSET = { x: -0.14, y: 0.12, lerp: 0.07 } as const;
const BAR = { desktop: { w: 560, h: 26, y: 120 }, touch: { w: 760, h: 40, y: 170 } } as const;
const BREATH = { scaleY: 0.94, ms: 900 } as const;
const FADE_MS = 700;
/** Balanço do fundo: deslocamento (px), giro (graus) e ritmos diferentes por eixo. */
const BG_SWAY = { breath: 1.03, breathMs: 9000, dx: 18, xMs: 6200, dy: 10, yMs: 4700, angle: 0.6, angleMs: 7900 } as const;
/** Abertura: o nome aparece no preto, fica um tempo e sobe para dar lugar às instruções. */
const TITLE_INTRO = { fadeInMs: 1200, holdMs: 1400, riseMs: 900, riseToY: 0.2, riseScale: 0.62 } as const;
/** Queda: quanto ela despenca (px de tela) e em quanto tempo. */
const FALL = { drop: 760, ms: 1000, spin: 220 } as const;

type Phase = 'title' | 'ready' | 'aim' | 'air' | 'hang' | 'climb' | 'fall' | 'over' | 'done';
type NixyPose = keyof typeof NIXY;

export interface CrossingData {
  chapter: number;
  /** Tentando de novo depois de cair: sem a abertura com o nome do minigame. */
  retry?: boolean;
}

/**
 * Travessia das pedras flutuantes (entre a cena de abertura e a narração do Capítulo 2).
 * Abre com o nome do minigame e as instruções. Apertar com o marcador dentro da faixa = pulo
 * certo. Errou: ela se segura na beirada e o jogador tem 2,5 s apertando rápido para subir;
 * senão ela cai e é fim de jogo (tentar de novo ou menu). Toque, teclado e controle.
 */
export class CrossingScene extends Phaser.Scene {
  private chapter = 2;
  private retry = false;
  private phase: Phase = 'title';
  private jumpIndex = 0;
  private rocks: { x: number; y: number }[] = [];
  private nixy!: Phaser.GameObjects.Image;
  private breath?: Phaser.Tweens.Tween;
  private bar!: { w: number; h: number; y: number };
  private touch = false;
  private hud!: Phaser.GameObjects.Container;
  private barGfx!: Phaser.GameObjects.Graphics;
  private cursor!: Phaser.GameObjects.Rectangle;
  private jumpHint!: InputHint;
  private climbHint!: InputHint;
  /** Contador minimalista no topo (pedra atual / total e quantas faltam). */
  private counter!: Phaser.GameObjects.Text;
  private blackout!: Phaser.GameObjects.Rectangle;
  private title?: Phaser.GameObjects.Image;
  private instructions?: Phaser.GameObjects.Container;
  private options: Phaser.GameObjects.Text[] = [];
  private selected = 0;
  private zone: MeterZone = { from: 0, to: 0 };
  private meterStart = 0;
  private grip = 0;
  private hangMs = 0;
  private pendingPresses = 0;
  /** Só depois de atravessar uma vez (minifase obrigatória na primeira). */
  private skipButton?: SkipButton;

  constructor() {
    super('CrossingScene');
  }

  init(data: CrossingData): void {
    this.chapter = data?.chapter ?? 2;
    this.retry = Boolean(data?.retry);
    this.phase = 'title';
    this.jumpIndex = 0;
    this.rocks = [];
    this.breath = undefined;
    this.title = undefined;
    this.instructions = undefined;
    this.options = [];
    this.selected = 0;
    this.grip = 0;
    this.hangMs = 0;
    this.pendingPresses = 0;
    this.skipButton = undefined;
  }

  preload(): void {
    for (const a of [...Object.values(NIXY), ROCK]) {
      if (!this.textures.exists(a.key)) this.load.image(a.key, `${ART_DIR}/${a.file}`);
    }
    for (const a of [BACKGROUND, TITLE]) {
      if (!this.textures.exists(a.key)) this.load.image(a.key, a.file);
    }
  }

  create(): void {
    const { width, height } = this.scale;
    this.touch = isTouchDevice(this);
    this.bar = this.touch ? BAR.touch : BAR.desktop;
    SoundManager.getInstance().setScene(this);
    SoundManager.getInstance().playChapter2CrossingMusic();

    this.createBackground();
    this.createRocks();
    this.nixy = this.add.image(this.rocks[0].x, this.rocks[0].y, NIXY.idle.key).setDepth(20);
    this.setPose('idle');
    this.startBreath();

    const cam = this.cameras.main;
    cam.setRoundPixels(true);
    cam.startFollow(this.nixy, true, CAMERA_OFFSET.lerp, CAMERA_OFFSET.lerp);
    cam.setFollowOffset(CAMERA_OFFSET.x * width, CAMERA_OFFSET.y * height);
    cam.centerOn(this.nixy.x - CAMERA_OFFSET.x * width, this.nixy.y - CAMERA_OFFSET.y * height);

    this.createHud();
    // Tela preta por cima de tudo (abertura, queda); some quando o jogo começa
    this.blackout = this.add.rectangle(width / 2, height / 2, width, height, T.black, 1).setScrollFactor(0).setDepth(150);
    if (isMinigameCleared('crossing')) this.skipButton = new SkipButton(this, TXT.skip, () => this.skip(), 200);
    this.setupInput();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

    if (this.retry) this.beginPlay();
    else this.playTitleIntro();
  }

  update(time: number, delta: number): void {
    if (this.phase === 'done') return;
    const nav = GamepadManager.getInstance().getMenuNavigation(this);
    if (this.phase === 'over') {
      if (nav.up || nav.down) this.moveSelection(nav.up ? -1 : 1);
      else if (nav.confirm) this.chooseOption();
      return;
    }
    if (nav.cancel) this.skip();
    else if (nav.confirm) this.press();

    if (this.phase === 'aim') {
      const pos = meterPosition(time - this.meterStart, meterPeriodMs(B, this.jumpIndex));
      this.cursor.setX(-this.bar.w / 2 + pos * this.bar.w);
    } else if (this.phase === 'hang') {
      this.hangMs += delta;
      this.grip = mashStep(this.grip, this.pendingPresses, delta, B);
      this.pendingPresses = 0;
      this.drawGrip();
      if (this.grip >= 1) this.climb();
      else if (hangTimedOut(this.hangMs, this.grip, B)) this.fall();
    }
  }

  // --- Montagem -------------------------------------------------------------------------------

  private createBackground(): void {
    const { width, height } = this.scale;
    const bg = this.add.image(width / 2, height / 2, BACKGROUND.key).setScrollFactor(0).setDepth(0);
    bg.setScale(Math.max(width / bg.width, height / bg.height) * 1.1);
    this.add.rectangle(width / 2, height / 2, width, height, T.shade, T.shadeAlpha).setScrollFactor(0).setDepth(1);
    // Céu vivo (pedido do dono): respira devagar e balança de leve, cada eixo num ritmo, para
    // não repetir em sincronia. A escala 1.08 cobre as bordas no balanço.
    const s = BG_SWAY;
    this.tweens.add({ targets: bg, scale: bg.scale * s.breath, duration: s.breathMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: bg, x: width / 2 + s.dx, duration: s.xMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: bg, y: height / 2 - s.dy, duration: s.yMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: bg, angle: s.angle, duration: s.angleMs, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** Pedras em escada (sempre à direita e mais alta), espelhando algumas para variar. */
  private createRocks(): void {
    let x = 0;
    let y = 0;
    for (let i = 0; i <= B.jumps; i++) {
      if (i > 0) {
        const o = rockOffset(i - 1);
        x += o.dx;
        y += o.dy;
      }
      this.add
        .image(x, y, ROCK.key)
        .setOrigin(0.5, ROCK.surfaceY / ART)
        .setScale(SCALE.rock)
        .setFlipX(i % 2 === 1)
        .setDepth(10);
      this.rocks.push({ x, y });
    }
  }

  private hintOptions(): { glyphHeight: number; fontSize: number; color: string; align: 'center'; glyphColor: number } {
    return {
      glyphHeight: this.touch ? 48 : 30,
      fontSize: this.touch ? 26 : 16,
      color: INPUT_HINT_THEME.prompt,
      align: 'center',
      glyphColor: T.glyph,
    };
  }

  private createHud(): void {
    const { width, height } = this.scale;
    this.hud = this.add.container(width / 2, height - this.bar.y).setScrollFactor(0).setDepth(100);
    this.barGfx = this.add.graphics();
    this.cursor = this.add.rectangle(0, 0, this.touch ? 10 : 7, this.bar.h + 18, T.cursor, 1);
    const hintY = this.bar.h / 2 + (this.touch ? 58 : 40);
    this.jumpHint = new InputHint(this, 0, hintY, ['advance', { text: TXT.jumpHint }], this.hintOptions());
    this.climbHint = new InputHint(this, 0, hintY, ['advance', { text: TXT.climbHint }], this.hintOptions());
    this.tweens.add({ targets: this.climbHint.container, scale: 1.08, duration: 160, yoyo: true, repeat: -1 });
    this.hud.add([this.barGfx, this.cursor, this.jumpHint.container, this.climbHint.container]);
    this.hud.setVisible(false);

    // Texto solto no topo, sem placa (fica atrás da tela preta da abertura e da queda)
    this.counter = this.add
      .text(width / 2, this.touch ? 56 : 36, '', {
        fontFamily: PIXEL_FONT,
        fontSize: this.touch ? '26px' : '17px',
        color: T.text,
        stroke: T.textStroke,
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setScrollFactor(0)
      .setDepth(100)
      .setAlpha(0.9);
    this.updateCounter(false);
  }

  private updateCounter(pop: boolean): void {
    this.counter.setText(TXT.counter(this.jumpIndex, B.jumps));
    if (pop) this.tweens.add({ targets: this.counter, scale: 1.15, duration: 90, yoyo: true });
  }

  private setupInput(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.skipButton?.containsPointer(pointer)) return;
      if (this.phase === 'over') {
        const hit = this.options.findIndex((o) => o.getBounds().contains(pointer.x, pointer.y));
        if (hit >= 0) {
          this.selected = hit;
          this.chooseOption();
        }
        return;
      }
      this.press();
    });
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (this.phase === 'over') {
        if (['ArrowUp', 'KeyW'].includes(event.code)) this.moveSelection(-1);
        else if (['ArrowDown', 'KeyS'].includes(event.code)) this.moveSelection(1);
        else if (['Space', 'Enter', 'KeyE'].includes(event.code)) this.chooseOption();
        return;
      }
      if (event.code === 'Escape') this.skip();
      else if (['Space', 'Enter', 'KeyE', 'KeyW', 'ArrowUp'].includes(event.code) && !event.repeat) this.press();
    });
  }

  // --- Abertura: nome do minigame e instruções ------------------------------------------------

  private playTitleIntro(): void {
    const { width, height } = this.scale;
    const fit = Math.min((width * 0.72) / 1100, (height * 0.6) / 536);
    this.title = this.add.image(width / 2, height / 2, TITLE.key).setScrollFactor(0).setDepth(160).setAlpha(0).setScale(fit * 0.92);
    this.tweens.add({ targets: this.title, alpha: 1, scale: fit, duration: TITLE_INTRO.fadeInMs, ease: 'Sine.easeOut' });
    this.time.delayedCall(TITLE_INTRO.fadeInMs + TITLE_INTRO.holdMs, () => {
      this.tweens.add({
        targets: this.title,
        y: height * TITLE_INTRO.riseToY,
        scale: fit * TITLE_INTRO.riseScale,
        duration: TITLE_INTRO.riseMs,
        ease: 'Cubic.easeInOut',
        onComplete: () => this.showInstructions(),
      });
    });
  }

  /** Descrição e botões (com o ícone do aparelho em uso), direto sobre o preto. */
  private showInstructions(): void {
    const { width, height } = this.scale;
    const c = this.add.container(0, 0).setScrollFactor(0).setDepth(160).setAlpha(0);
    const desc = this.add.text(width / 2, height * 0.44, TXT.description, {
      fontFamily: PIXEL_FONT,
      fontSize: this.touch ? '28px' : '20px',
      color: T.text,
      stroke: T.textStroke,
      strokeThickness: 3,
      align: 'center',
      wordWrap: { width: width - 120, useAdvancedWrap: true },
    }).setOrigin(0.5);
    const gap = this.touch ? 0.1 : 0.08;
    const jump = new InputHint(this, width / 2, height * (0.44 + gap * 1.3), ['advance', { text: TXT.jump }], this.hintOptions());
    const climb = new InputHint(this, width / 2, height * (0.44 + gap * 2.3), ['advance', { text: TXT.climb }], this.hintOptions());
    const start = new InputHint(this, width / 2, height * 0.84, ['advance', { text: TXT.start }], {
      ...this.hintOptions(),
      fontSize: this.touch ? 34 : 22,
      glyphHeight: this.touch ? 56 : 36,
    });
    this.tweens.add({ targets: start.container, alpha: 0.35, duration: 550, yoyo: true, repeat: -1 });
    c.add([desc, jump.container, climb.container, start.container]);
    this.instructions = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 450, onComplete: () => { this.phase = 'ready'; } });
  }

  /** Some o título, clareia a cena e libera o primeiro pulo. */
  private beginPlay(): void {
    this.phase = 'title';
    const fadeOut = [this.title, this.instructions].filter((o): o is NonNullable<typeof o> => o !== undefined);
    if (fadeOut.length > 0) this.tweens.add({ targets: fadeOut, alpha: 0, duration: 400 });
    this.tweens.add({
      targets: this.blackout,
      alpha: 0,
      delay: fadeOut.length > 0 ? 250 : 0,
      duration: FADE_MS,
      onComplete: () => this.startAim(),
    });
  }

  // --- Pulo -----------------------------------------------------------------------------------

  private startAim(): void {
    if (this.phase === 'done' || this.phase === 'over' || this.phase === 'fall') return;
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
    if (this.phase === 'ready') {
      SoundManager.getInstance().playMenuClick();
      this.beginPlay();
    } else if (this.phase === 'aim') {
      this.jump();
    } else if (this.phase === 'hang') {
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
    const edgeX = target.x + (ROCK.leftEdgeX + 1 - ART / 2) * SCALE.rock;
    this.arcTo(edgeX, target.y, ARC.short, B.shortJumpMs, () => this.hangOn(), 'hang');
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

  /** Pousou: abaixa com o impacto, sobe um pouquinho e volta a respirar (pedido do dono). */
  private land(): void {
    this.jumpIndex++;
    this.updateCounter(true);
    this.setPose('idle');
    SoundManager.getInstance().playGemCollect();
    const s = SCALE.nixy;
    const q = B.landSquash;
    this.tweens.chain({
      targets: this.nixy,
      tweens: [
        { scaleY: s * q.down, scaleX: s * (2 - q.down) * 0.92, duration: q.ms, ease: 'Quad.easeOut' },
        { scaleY: s * q.up, scaleX: s * 0.96, duration: q.ms, ease: 'Quad.easeOut' },
        { scaleY: s, scaleX: s, duration: q.ms, ease: 'Quad.easeIn' },
      ],
      onComplete: () => {
        if (this.nixy.texture.key === NIXY.idle.key) this.startBreath();
      },
    });
    if (this.jumpIndex >= B.jumps) {
      this.arrive();
      return;
    }
    this.hud.setVisible(false);
    this.time.delayedCall(B.landPauseMs, () => this.startAim());
  }

  // --- Pendurada e queda ----------------------------------------------------------------------

  private hangOn(): void {
    this.phase = 'hang';
    this.setPose('hang');
    SoundManager.getInstance().playPlayerHurt();
    this.cameras.main.shake(160, 0.006);
    this.grip = 0;
    this.hangMs = 0;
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

  /** Não subiu a tempo: solta a pedra e despenca no abismo. */
  private fall(): void {
    this.phase = 'fall';
    this.hud.setVisible(false);
    this.setPose('jump');
    this.cameras.main.stopFollow();
    SoundManager.getInstance().playPlayerHurt();
    this.tweens.add({
      targets: this.nixy,
      y: this.nixy.y + FALL.drop,
      angle: FALL.spin,
      alpha: 0,
      duration: FALL.ms,
      ease: 'Quad.easeIn',
      onComplete: () => this.showGameOver(),
    });
  }

  private showGameOver(): void {
    const { width, height } = this.scale;
    SoundManager.getInstance().playGameOver();
    this.tweens.add({ targets: this.blackout, alpha: 0.82, duration: 500 });
    const title = this.add.text(width / 2, height * 0.36, TXT.fallTitle, {
      fontFamily: PIXEL_FONT,
      fontSize: this.touch ? '44px' : '32px',
      fontStyle: 'bold',
      color: T.fallTitle,
      stroke: T.textStroke,
      strokeThickness: 6,
    }).setOrigin(0.5).setScrollFactor(0).setDepth(170).setAlpha(0);
    this.tweens.add({ targets: title, alpha: 1, duration: 500 });
    this.options = [TXT.retry, TXT.menu].map((label, i) =>
      this.add.text(width / 2, height * (0.54 + i * (this.touch ? 0.14 : 0.1)), label, {
        fontFamily: PIXEL_FONT,
        fontSize: this.touch ? '34px' : '22px',
        color: T.option,
        stroke: T.textStroke,
        strokeThickness: 4,
      }).setOrigin(0.5).setScrollFactor(0).setDepth(170).setPadding(24, 12, 24, 12),
    );
    this.selected = 0;
    this.renderOptions();
    this.time.delayedCall(400, () => { this.phase = 'over'; });
  }

  private moveSelection(step: number): void {
    this.selected = (this.selected + step + this.options.length) % this.options.length;
    SoundManager.getInstance().playMenuHover();
    this.renderOptions();
  }

  private renderOptions(): void {
    const labels = [TXT.retry, TXT.menu];
    this.options.forEach((o, i) => {
      const on = i === this.selected;
      o.setText(on ? `▸ ${labels[i]} ◂` : labels[i]).setColor(on ? T.optionSelected : T.option);
    });
  }

  private chooseOption(): void {
    if (this.phase !== 'over') return;
    this.phase = 'done';
    SoundManager.getInstance().playMenuClick();
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      if (this.selected === 0) {
        this.scene.restart({ chapter: this.chapter, retry: true });
      } else {
        SoundManager.getInstance().stopMusic(300);
        this.scene.start('MenuScene');
      }
    });
  }

  // --- Fim ------------------------------------------------------------------------------------

  /** Última pedra: um respiro olhando para cima e segue para a narração. */
  private arrive(): void {
    this.phase = 'done';
    markMinigameCleared('crossing');
    this.skipButton?.setVisible(false);
    this.hud.setVisible(false);
    SoundManager.getInstance().playStampImpact();
    this.cameras.main.stopFollow();
    this.cameras.main.pan(this.nixy.x, this.nixy.y - this.scale.height * 0.35, 1600, 'Sine.easeInOut');
    this.time.delayedCall(1700, () => {
      this.cameras.main.fadeOut(FADE_MS * 1.5, 0, 0, 0);
      this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
        this.scene.start('ChapterIntroScene', { chapter: this.chapter, part: 'narration' });
      });
    });
  }

  /** Já atravessou antes: vai direto para a narração do capítulo. */
  private skip(): void {
    if (!this.skipButton || this.phase === 'done') return;
    this.phase = 'done';
    this.skipButton.setVisible(false);
    SoundManager.getInstance().playMenuClick();
    this.cameras.main.fadeOut(250, 0, 0, 0);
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

  /** Barra de escalada (enche apertando) e, embaixo, o tempo que ainda dá para se segurar. */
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
    const left = hangTimeLeft(this.hangMs, B);
    g.fillStyle(T.timer, 1);
    g.fillRect(-(w * left) / 2, h / 2 + 8, w * left, this.touch ? 8 : 5);
  }

  /** Troca a pose e o ponto de apoio (pés na pedra, ou mãos na beirada). */
  private setPose(pose: NixyPose): void {
    const art = NIXY[pose];
    this.breath?.stop();
    this.breath = undefined;
    this.tweens.killTweensOf(this.nixy);
    this.nixy.setTexture(art.key).setOrigin(art.anchor.x / ART, art.anchor.y / ART).setScale(SCALE.nixy);
  }

  /** Respirando: encolhe e volta devagar, com os pés parados na pedra. */
  private startBreath(): void {
    this.breath?.stop();
    this.breath = this.tweens.add({
      targets: this.nixy,
      scaleY: SCALE.nixy * BREATH.scaleY,
      duration: BREATH.ms,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private cleanup(): void {
    this.input.removeAllListeners();
    this.input.keyboard?.removeAllListeners();
    this.input.keyboard?.removeAllKeys(true);
    this.time.removeAllEvents();
    // Arte pequena (o tentar de novo recarrega rápido); sai da memória de vídeo do celular
    for (const a of [...Object.values(NIXY), ROCK, BACKGROUND, TITLE]) {
      if (this.textures.exists(a.key)) this.textures.remove(a.key);
    }
  }
}
