import Phaser from 'phaser';
import { SKULL_RACE_BALANCE as B } from '../config/balance';
import { SKULL_RACE_THEME as T, INPUT_HINT_THEME } from '../config/theme';
import { SKULL_RACE_TEXT as TXT } from '../config/dialogues';
import { SKULL_RACE_BGM } from '../config/musicConfig';
import { SoundManager } from '../systems/SoundManager';
import { GamepadManager } from '../systems/GamepadManager';
import { isMinigameCleared, markMinigameCleared } from '../systems/minigameProgress';
import {
  boxesOverlap,
  isGrounded,
  jumpStep,
  livesAfterHit,
  nextRockDelayMs,
  raceMsLeft,
  raceProgress,
  raceSpeed,
  raceWon,
  startJump,
  type Box,
  type JumpState,
} from '../systems/skullRaceLogic';
import { isTouchDevice, SkipButton } from '../ui/SkipButton';
import { InputHint } from '../ui/InputHint';

const ART_DIR = 'assets/sprites/skull-race';
const PIXEL_FONT = "'Silkscreen', 'Press Start 2P', monospace";

/**
 * Caveira do Azazel (arte do dono, 101 x 60 px nativos; fonte em
 * art-source/novos/capitulo3-corrida/, recortada por scripts/cut-skull-race.py).
 * `seat`: topo do crânio, onde ficam os pés da Nixy. `hit`: crânio e mandíbula, sem as chamas.
 */
const SKULL = {
  open: { key: 'race-skull-open', file: `${ART_DIR}/skull-open.png` },
  closed: { key: 'race-skull-closed', file: `${ART_DIR}/skull-closed.png` },
  w: 101,
  h: 60,
  seat: { x: 71, y: 12 },
  hit: { x0: 58, y0: 16, x1: 92, y1: 58 },
} as const;
/** Pedra de cristal (44 x 58 px nativos). `hit`: o miolo, sem as pontas finas. */
const ROCK = { key: 'race-rock', file: `${ART_DIR}/rock.png`, w: 44, h: 58, hit: { x0: 13, y0: 16, x1: 33, y1: 58 } } as const;
const BACKGROUND = { key: 'race-bg', file: `${ART_DIR}/background.jpg`, h: 558 } as const;
const TITLE = { key: 'race-title', file: `${ART_DIR}/title.png`, w: 1100, h: 605 } as const;
/** A Nixy minimalista da travessia (16 px). `anchor`: os pés. */
const NIXY = {
  idle: { key: 'race-nixy-idle', file: 'assets/sprites/crossing/nixy-idle.png', anchor: { x: 9, y: 16 } },
  jump: { key: 'race-nixy-jump', file: 'assets/sprites/crossing/nixy-jump.png', anchor: { x: 8, y: 16 } },
} as const;
const ART = 16;

const SCALE = { skull: 3.2, nixy: 5, rock: { min: 2.2, max: 2.6 } } as const;
const LAYOUT = { riderX: 0.24, groundY: 0.86, hover: 14, rockSink: 6 } as const;
/** Boca abre e fecha neste ritmo; a cada troca a caveira balança um pouco (pedido do dono). */
const CHOMP = { ms: 210, angle: 3.5, lift: 7, wobbleMs: 95 } as const;
/** Flutuando: sobe e desce devagar. */
const HOVER_BOB = { px: 6, ms: 900 } as const;
const FADE_MS = 700;
const TITLE_INTRO = { fadeInMs: 1200, holdMs: 1400, riseMs: 900, riseToY: 0.2, riseScale: 0.62 } as const;
/** Ela voa da caveira e some por baixo da tela. */
const FALL = { up: 120, upMs: 380, drop: 900, dropMs: 900, dx: -260, spin: -540 } as const;
/** Últimos segundos: o tempo fica amarelo. */
const URGENT_MS = 10000;

type Phase = 'title' | 'ready' | 'play' | 'fall' | 'over' | 'finish' | 'done';

export interface SkullRaceData {
  chapter: number;
  /** Tentando de novo depois de cair: sem a abertura com o nome do minigame. */
  retry?: boolean;
}

interface Rock {
  img: Phaser.GameObjects.Image;
  hit: boolean;
}

/**
 * Corrida na caveira (entre o fim do Capítulo 2 e o Capítulo 3): a Nixy monta a cabeça do
 * Azazel, que voa rente ao chão abrindo e fechando a boca. Pedras vêm da direita; apertar pula.
 * 3 vidas; perdeu todas, ela cai da caveira e é fim de jogo. Sobreviveu 50 s: segue para o
 * Capítulo 3. Obrigatória na primeira vez; depois de vencida aparece o PULAR.
 */
export class SkullRaceScene extends Phaser.Scene {
  private chapter = 3;
  private retry = false;
  private phase: Phase = 'title';
  private touch = false;
  private elapsed = 0;
  private lives: number = B.lives;
  private jump: JumpState = { height: 0, vy: 0 };
  /** Aperto guardado (ms que ainda vale): pula assim que tocar o chão. */
  private jumpBuffer = 0;
  private invulnerableUntil = 0;
  private nextRockIn = 0;
  private speed = 0;
  private rocks: Rock[] = [];
  private groundY = 0;
  private bg!: Phaser.GameObjects.TileSprite;
  private bgTileScale = 1;
  private rider!: Phaser.GameObjects.Container;
  private rig!: Phaser.GameObjects.Container;
  private skull!: Phaser.GameObjects.Image;
  private nixy!: Phaser.GameObjects.Image;
  private shadow!: Phaser.GameObjects.Ellipse;
  private mouthOpen = false;
  private chompTimer?: Phaser.Time.TimerEvent;
  private bob = 0;
  private blink?: Phaser.Tweens.Tween;
  private hearts!: Phaser.GameObjects.Graphics;
  private timerText!: Phaser.GameObjects.Text;
  private hitFlash!: Phaser.GameObjects.Rectangle;
  private blackout!: Phaser.GameObjects.Rectangle;
  private title?: Phaser.GameObjects.Image;
  private instructions?: Phaser.GameObjects.Container;
  private options: Phaser.GameObjects.Text[] = [];
  private selected = 0;
  private skipButton?: SkipButton;

  constructor() {
    super('SkullRaceScene');
  }

  init(data: SkullRaceData): void {
    this.chapter = data?.chapter ?? 3;
    this.retry = Boolean(data?.retry);
    this.phase = 'title';
    this.elapsed = 0;
    this.lives = B.lives;
    this.jump = { height: 0, vy: 0 };
    this.jumpBuffer = 0;
    this.invulnerableUntil = 0;
    this.nextRockIn = B.firstRockMs;
    this.speed = 0;
    this.rocks = [];
    this.mouthOpen = false;
    this.chompTimer = undefined;
    this.bob = 0;
    this.blink = undefined;
    this.title = undefined;
    this.instructions = undefined;
    this.options = [];
    this.selected = 0;
    this.skipButton = undefined;
  }

  preload(): void {
    for (const a of [SKULL.open, SKULL.closed, ROCK, BACKGROUND, TITLE, NIXY.idle, NIXY.jump]) {
      if (!this.textures.exists(a.key)) this.load.image(a.key, a.file);
    }
    if (!this.cache.audio.exists(SKULL_RACE_BGM.key)) this.load.audio(SKULL_RACE_BGM.key, SKULL_RACE_BGM.file);
  }

  create(): void {
    const { width, height } = this.scale;
    this.touch = isTouchDevice(this);
    this.groundY = Math.round(height * LAYOUT.groundY);
    SoundManager.getInstance().setScene(this);
    SoundManager.getInstance().playSkullRaceMusic();

    this.createBackground();
    this.createRider();
    this.createHud();
    this.hitFlash = this.add.rectangle(width / 2, height / 2, width, height, T.hitFlash, 0).setDepth(90);
    this.blackout = this.add.rectangle(width / 2, height / 2, width, height, T.black, 1).setDepth(150);
    if (isMinigameCleared('skull-race')) this.skipButton = new SkipButton(this, TXT.skip, () => this.skip(), 200);
    this.setupInput();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

    if (this.retry) this.beginPlay();
    else this.playTitleIntro();
  }

  update(_time: number, delta: number): void {
    if (this.phase === 'done') return;
    const nav = GamepadManager.getInstance().getMenuNavigation(this);
    if (this.phase === 'over') {
      if (nav.up || nav.down) this.moveSelection(nav.up ? -1 : 1);
      else if (nav.confirm) this.chooseOption();
      return;
    }
    if (nav.cancel) this.skip();
    else if (nav.confirm) this.press();

    // A caveira flutua sempre (também na abertura, atrás do preto)
    this.bob += delta;
    const dt = Math.min(delta, 50);
    if (this.phase === 'play') this.updatePlay(dt);
    else if (this.phase === 'fall' || this.phase === 'finish') this.moveWorld(dt, this.speed);
    this.placeRider();
  }

  // --- Montagem -------------------------------------------------------------------------------

  /** Fundo que repete sem costura e corre para a esquerda (a sensação de velocidade). */
  private createBackground(): void {
    const { width, height } = this.scale;
    this.bgTileScale = height / BACKGROUND.h;
    this.bg = this.add.tileSprite(0, 0, width, height, BACKGROUND.key).setOrigin(0).setDepth(0);
    this.bg.setTileScale(this.bgTileScale);
  }

  /** Caveira com a Nixy no topo do crânio. `rider` pula; `rig` balança a cada mordida. */
  private createRider(): void {
    const sx = (SKULL.seat.x - SKULL.w / 2) * SCALE.skull;
    const sy = (SKULL.seat.y - SKULL.h) * SCALE.skull;
    this.skull = this.add.image(0, 0, SKULL.closed.key).setOrigin(0.5, 1).setScale(SCALE.skull);
    this.nixy = this.add.image(sx, sy + SCALE.skull, NIXY.idle.key);
    this.setNixyPose('idle');
    this.rig = this.add.container(0, 0, [this.skull, this.nixy]);
    this.rider = this.add.container(this.scale.width * LAYOUT.riderX, this.groundY, [this.rig]).setDepth(20);
    this.shadow = this.add
      .ellipse(this.rider.x + 10 * SCALE.skull, this.groundY, 40 * SCALE.skull, 6 * SCALE.skull, T.shadow, T.shadowAlpha)
      .setDepth(5);
    this.chompTimer = this.time.addEvent({ delay: CHOMP.ms, loop: true, callback: () => this.chomp() });
    this.placeRider();
  }

  /** Troca boca aberta/fechada e dá um tranco (gira e sobe um pouco, volta). */
  private chomp(): void {
    this.mouthOpen = !this.mouthOpen;
    this.skull.setTexture(this.mouthOpen ? SKULL.open.key : SKULL.closed.key);
    this.tweens.killTweensOf(this.rig);
    this.rig.setAngle(0).setY(0);
    this.tweens.add({
      targets: this.rig,
      angle: this.mouthOpen ? -CHOMP.angle : CHOMP.angle * 0.6,
      y: -CHOMP.lift,
      duration: CHOMP.wobbleMs,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
  }

  private placeRider(): void {
    const bob = Math.sin((this.bob / HOVER_BOB.ms) * Math.PI * 2) * HOVER_BOB.px;
    this.rider.setY(this.groundY - LAYOUT.hover - this.jump.height + bob);
    // Sombra encolhe e clareia quando ela sobe
    const k = Math.max(0.35, 1 - this.jump.height / 320);
    this.shadow.setX(this.rider.x + 10 * SCALE.skull).setScale(k, 1).setAlpha(k);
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

  /** Vidas no canto e o tempo no topo, soltos sobre a cena (sem placa). */
  private createHud(): void {
    const { width } = this.scale;
    this.hearts = this.add.graphics().setDepth(100);
    this.timerText = this.add
      .text(width / 2, this.touch ? 56 : 36, '', {
        fontFamily: PIXEL_FONT,
        fontSize: this.touch ? '40px' : '28px',
        color: T.text,
        stroke: T.textStroke,
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(100);
    this.drawHearts();
    this.updateTimer();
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
    const fit = Math.min((width * 0.72) / TITLE.w, (height * 0.6) / TITLE.h);
    this.title = this.add.image(width / 2, height / 2, TITLE.key).setDepth(160).setAlpha(0).setScale(fit * 0.92);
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

  private showInstructions(): void {
    const { width, height } = this.scale;
    const c = this.add.container(0, 0).setDepth(160).setAlpha(0);
    const desc = this.add.text(width / 2, height * 0.46, TXT.description, {
      fontFamily: PIXEL_FONT,
      fontSize: this.touch ? '28px' : '20px',
      color: T.text,
      stroke: T.textStroke,
      strokeThickness: 3,
      align: 'center',
      wordWrap: { width: width - 160, useAdvancedWrap: true },
    }).setOrigin(0.5);
    const gap = this.touch ? 0.1 : 0.08;
    const jump = new InputHint(this, width / 2, height * (0.46 + gap * 1.4), ['advance', { text: TXT.jump }], this.hintOptions());
    const lives = this.add.text(width / 2, height * (0.46 + gap * 2.3), TXT.lives, {
      fontFamily: PIXEL_FONT,
      fontSize: this.touch ? '24px' : '16px',
      color: T.text,
      stroke: T.textStroke,
      strokeThickness: 3,
    }).setOrigin(0.5);
    const start = new InputHint(this, width / 2, height * 0.86, ['advance', { text: TXT.start }], {
      ...this.hintOptions(),
      fontSize: this.touch ? 34 : 22,
      glyphHeight: this.touch ? 56 : 36,
    });
    this.tweens.add({ targets: start.container, alpha: 0.35, duration: 550, yoyo: true, repeat: -1 });
    c.add([desc, jump.container, lives, start.container]);
    this.instructions = c;
    this.tweens.add({ targets: c, alpha: 1, duration: 450, onComplete: () => { this.phase = 'ready'; } });
  }

  private beginPlay(): void {
    this.phase = 'title';
    const fadeOut = [this.title, this.instructions].filter((o): o is NonNullable<typeof o> => o !== undefined);
    if (fadeOut.length > 0) this.tweens.add({ targets: fadeOut, alpha: 0, duration: 400 });
    this.tweens.add({
      targets: this.blackout,
      alpha: 0,
      delay: fadeOut.length > 0 ? 250 : 0,
      duration: FADE_MS,
      onComplete: () => {
        this.phase = 'play';
        this.jumpBuffer = 0;
      },
    });
  }

  // --- Corrida --------------------------------------------------------------------------------

  private press(): void {
    if (this.phase === 'ready') {
      SoundManager.getInstance().playMenuClick();
      this.beginPlay();
    } else if (this.phase === 'play') {
      this.jumpBuffer = B.jumpBufferMs;
    }
  }

  private updatePlay(dt: number): void {
    this.elapsed += dt;
    const progress = raceProgress(this.elapsed, B);
    this.speed = raceSpeed(progress, B);

    // Pulo (com tolerância: apertou um pouco antes de pousar, pula ao tocar o chão)
    if (isGrounded(this.jump) && this.jumpBuffer > 0) {
      this.jumpBuffer = 0;
      this.jump = startJump(this.jump, B);
      this.setNixyPose('jump');
      SoundManager.getInstance().playDash();
    } else if (!isGrounded(this.jump)) {
      this.jump = jumpStep(this.jump, dt, B);
      if (isGrounded(this.jump)) this.land();
    }

    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt);
    this.nextRockIn -= dt;
    if (this.nextRockIn <= 0) {
      this.spawnRock();
      this.nextRockIn = nextRockDelayMs(progress, Math.random(), B);
    }
    this.moveWorld(dt, this.speed);
    this.checkHits();
    this.updateTimer();
    if (raceWon(this.elapsed, B)) this.finish();
  }

  private land(): void {
    this.setNixyPose('idle');
    // Pousou: amassa um pouquinho
    this.tweens.add({ targets: this.nixy, scaleY: SCALE.nixy * 0.82, scaleX: SCALE.nixy * 1.1, duration: 80, yoyo: true });
  }

  private spawnRock(): void {
    const scale = Phaser.Math.FloatBetween(SCALE.rock.min, SCALE.rock.max);
    const img = this.add
      .image(this.scale.width + ROCK.w * scale, this.groundY + LAYOUT.rockSink, ROCK.key)
      .setOrigin(0.5, 1)
      .setScale(scale)
      .setFlipX(Math.random() < 0.5)
      .setDepth(10);
    this.rocks.push({ img, hit: false });
  }

  /** Fundo e pedras andam para a esquerda; pedra que saiu da tela vai embora. */
  private moveWorld(dt: number, speed: number): void {
    const dx = (speed * dt) / 1000;
    this.bg.tilePositionX += dx / this.bgTileScale;
    for (const r of this.rocks) r.img.x -= dx;
    this.rocks = this.rocks.filter((r) => {
      if (r.img.x > -ROCK.w * SCALE.rock.max) return true;
      r.img.destroy();
      return false;
    });
  }

  private skullBox(): Box {
    const s = SCALE.skull;
    const x = this.rider.x + (SKULL.hit.x0 - SKULL.w / 2) * s;
    const y = this.rider.y + (SKULL.hit.y0 - SKULL.h) * s;
    return { x, y, w: (SKULL.hit.x1 - SKULL.hit.x0) * s, h: (SKULL.hit.y1 - SKULL.hit.y0) * s };
  }

  private rockBox(img: Phaser.GameObjects.Image): Box {
    const s = img.scaleX;
    // Espelhada, a parte cheia troca de lado
    const x0 = img.flipX ? ROCK.w - ROCK.hit.x1 : ROCK.hit.x0;
    return {
      x: img.x + (x0 - ROCK.w / 2) * s,
      y: img.y + (ROCK.hit.y0 - ROCK.h) * s,
      w: (ROCK.hit.x1 - ROCK.hit.x0) * s,
      h: (ROCK.hit.y1 - ROCK.hit.y0) * s,
    };
  }

  private checkHits(): void {
    if (this.elapsed < this.invulnerableUntil) return;
    const me = this.skullBox();
    const rock = this.rocks.find((r) => !r.hit && boxesOverlap(me, this.rockBox(r.img)));
    if (!rock) return;
    rock.hit = true;
    this.lives = livesAfterHit(this.lives);
    this.drawHearts(true);
    this.shatter(rock.img);
    SoundManager.getInstance().playPlayerHurt();
    this.cameras.main.shake(220, 0.012);
    this.hitFlash.setAlpha(T.hitFlashAlpha);
    this.tweens.add({ targets: this.hitFlash, alpha: 0, duration: 300 });
    if (this.lives <= 0) {
      this.fall();
      return;
    }
    this.invulnerableUntil = this.elapsed + B.invulnerableMs;
    this.blink?.stop();
    this.rig.setAlpha(1);
    this.blink = this.tweens.add({
      targets: this.rig,
      alpha: 0.25,
      duration: 90,
      yoyo: true,
      repeat: Math.floor(B.invulnerableMs / 180) - 1,
      onComplete: () => this.rig.setAlpha(1),
    });
  }

  /** A pedra que bateu voa em pedaços (gira, sobe e some). */
  private shatter(img: Phaser.GameObjects.Image): void {
    this.tweens.add({
      targets: img,
      y: img.y - 140,
      angle: Phaser.Math.Between(120, 260),
      alpha: 0,
      scale: img.scale * 0.6,
      duration: 520,
      ease: 'Quad.easeOut',
    });
  }

  private updateTimer(): void {
    const left = raceMsLeft(this.elapsed, B);
    this.timerText.setText(TXT.timer(left));
    this.timerText.setColor(left <= URGENT_MS && this.phase === 'play' ? T.timerUrgent : T.text);
  }

  // --- Queda e fim de jogo --------------------------------------------------------------------

  /** Sem vidas: a Nixy voa da caveira e cai para fora da tela; a caveira some à frente. */
  private fall(): void {
    this.phase = 'fall';
    this.blink?.stop();
    this.rig.setAlpha(1);
    this.timerText.setVisible(false);
    // Solta a Nixy do conjunto, no mesmo lugar da tela
    const m = this.nixy.getWorldTransformMatrix();
    this.rig.remove(this.nixy);
    this.add.existing(this.nixy);
    this.nixy.setPosition(m.tx, m.ty).setDepth(30);
    this.setNixyPose('jump');
    this.tweens.chain({
      targets: this.nixy,
      tweens: [
        { y: m.ty - FALL.up, x: m.tx + FALL.dx * 0.3, angle: FALL.spin * 0.3, duration: FALL.upMs, ease: 'Quad.easeOut' },
        { y: m.ty + FALL.drop, x: m.tx + FALL.dx, angle: FALL.spin, duration: FALL.dropMs, ease: 'Quad.easeIn' },
      ],
      onComplete: () => this.showGameOver(),
    });
    this.tweens.add({ targets: this.rider, x: this.scale.width + SKULL.w * SCALE.skull, duration: 1400, ease: 'Quad.easeIn' });
    this.tweens.add({ targets: this, speed: 0, duration: 1400, ease: 'Quad.easeOut' });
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
    }).setOrigin(0.5).setDepth(170).setAlpha(0);
    this.tweens.add({ targets: title, alpha: 1, duration: 500 });
    this.options = [TXT.retry, TXT.menu].map((label, i) =>
      this.add.text(width / 2, height * (0.54 + i * (this.touch ? 0.14 : 0.1)), label, {
        fontFamily: PIXEL_FONT,
        fontSize: this.touch ? '34px' : '22px',
        color: T.option,
        stroke: T.textStroke,
        strokeThickness: 4,
      }).setOrigin(0.5).setDepth(170).setPadding(24, 12, 24, 12),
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

  // --- Chegada --------------------------------------------------------------------------------

  /** 50 s: as pedras param, a caveira dispara para a direita e o Capítulo 3 começa. */
  private finish(): void {
    this.phase = 'finish';
    markMinigameCleared('skull-race');
    this.skipButton?.setVisible(false);
    this.timerText.setColor(T.timerUrgent);
    this.tweens.add({ targets: this.timerText, scale: 1.3, duration: 140, yoyo: true });
    SoundManager.getInstance().playStampImpact();
    this.tweens.add({
      targets: this.rider,
      x: this.scale.width + SKULL.w * SCALE.skull,
      delay: 500,
      duration: 1300,
      ease: 'Quad.easeIn',
    });
    this.time.delayedCall(1300, () => this.goToChapter(FADE_MS * 1.5));
  }

  private skip(): void {
    if (!this.skipButton || this.phase === 'done' || this.phase === 'finish') return;
    SoundManager.getInstance().playMenuClick();
    this.goToChapter(250);
  }

  private goToChapter(fadeMs: number): void {
    if (this.phase === 'done') return;
    this.phase = 'done';
    this.skipButton?.setVisible(false);
    SoundManager.getInstance().stopMusic(fadeMs);
    this.cameras.main.fadeOut(fadeMs, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('GameScene', { mode: 'story', chapter: this.chapter });
    });
  }

  // --- Desenho --------------------------------------------------------------------------------

  /** Corações de pixel (cheio = vida que resta). `pop`: o que acabou de perder pisca. */
  private drawHearts(pop = false): void {
    const shape = ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'];
    const px = this.touch ? 8 : 5;
    const gap = px * 2;
    const x0 = this.touch ? 40 : 28;
    const y0 = this.touch ? 34 : 22;
    const g = this.hearts;
    g.clear();
    for (let i = 0; i < B.lives; i++) {
      const hx = x0 + i * (7 * px + gap);
      const full = i < this.lives;
      shape.forEach((row, ry) =>
        [...row].forEach((c, rx) => {
          if (c !== 'X') return;
          g.fillStyle(T.heartEdge, 1);
          g.fillRect(hx + rx * px - 2, y0 + ry * px - 2, px + 4, px + 4);
        }),
      );
      shape.forEach((row, ry) =>
        [...row].forEach((c, rx) => {
          if (c !== 'X') return;
          const shine = full && ry === 1 && rx === 1;
          g.fillStyle(shine ? T.heartShine : full ? T.heart : T.heartEmpty, 1);
          g.fillRect(hx + rx * px, y0 + ry * px, px, px);
        }),
      );
    }
    if (pop) {
      this.tweens.killTweensOf(g);
      g.setAlpha(1);
      this.tweens.add({ targets: g, alpha: 0.3, duration: 80, yoyo: true, repeat: 2 });
    }
  }

  private setNixyPose(pose: keyof typeof NIXY): void {
    const art = NIXY[pose];
    this.tweens.killTweensOf(this.nixy);
    this.nixy.setTexture(art.key).setOrigin(art.anchor.x / ART, art.anchor.y / ART).setScale(SCALE.nixy).setAngle(0);
  }

  private cleanup(): void {
    this.chompTimer?.remove();
    this.input.removeAllListeners();
    this.input.keyboard?.removeAllListeners();
    this.input.keyboard?.removeAllKeys(true);
    this.time.removeAllEvents();
    // Arte pequena (o tentar de novo recarrega rápido); sai da memória de vídeo do celular
    for (const a of [SKULL.open, SKULL.closed, ROCK, BACKGROUND, TITLE, NIXY.idle, NIXY.jump]) {
      if (this.textures.exists(a.key)) this.textures.remove(a.key);
    }
  }
}
