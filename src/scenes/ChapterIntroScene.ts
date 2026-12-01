import Phaser from 'phaser';
import { SoundManager } from '../systems/SoundManager';
import { MusicDirector } from '../systems/MusicDirector';
import { LAZY_BGM_FILES } from '../config/musicConfig';
import { GamepadManager } from '../systems/GamepadManager';
import { CHAPTER_INTROS, type ChapterIntroScript } from '../config/dialogues';
import { CHAPTER_INTRO_THEME as T, INPUT_HINT_THEME } from '../config/theme';
import { SkipButton } from '../ui/SkipButton';
import { InputHint } from '../ui/InputHint';
import { isMinigameCleared } from '../systems/minigameProgress';

const PIXEL_FONT = "'Silkscreen', 'Press Start 2P', monospace";
const BOX = { w: 920, h: 130, bottom: 24, slant: 12 } as const;
/** Tela preta antes da primeira fala. */
const OPENING_DARK_MS = 1200;
/** A primeira imagem entra bem devagar (saindo do preto); as outras trocam mais rápido. */
const FIRST_IMAGE_FADE_MS = 2600;
const NEXT_IMAGE_FADE_MS = 1300;
/** Respiração lenta da câmera sobre a imagem. */
const DRIFT = { scale: 0.035, ms: 9000 } as const;
const TYPE_MS = 26;
/** Narração: cada parágrafo surge com fade, um depois do outro. */
const NARRATION = { fadeMs: 1400, gapMs: 2600, paragraphGap: 34, maxWidth: 900, liftAboveCenter: 20 } as const;
const BLACK_FADE_MS = 700;
/** Toques muito colados contam uma vez só. */
const ADVANCE_DEBOUNCE_MS = 180;

type Phase = 'busy' | 'line' | 'continue' | 'narration' | 'leaving';

export interface ChapterIntroData {
  chapter: number;
  /** 'narration': volta da travessia das pedras direto para a narração no preto. */
  part?: 'lines' | 'narration';
}

export function introImageKey(chapter: number, n: number): string {
  return `introchap${chapter}-${n}`;
}

/**
 * Abertura de capítulo: tela preta com a Nixy falando, as imagens vão surgindo atrás das falas,
 * depois some a caixa de fala e aparece "CONTINUAR". No preto, o narrador apresenta o círculo
 * novo e a partida começa. O roteiro mora em `CHAPTER_INTROS` (config/dialogues.ts).
 */
export class ChapterIntroScene extends Phaser.Scene {
  private chapter = 2;
  private narrationOnly = false;
  private script!: ChapterIntroScript;
  private phase: Phase = 'busy';
  private lineIndex = -1;
  private currentImage = 0;
  private bgA!: Phaser.GameObjects.Image;
  private bgB!: Phaser.GameObjects.Image;
  private activeIsA = true;
  private box!: Phaser.GameObjects.Container;
  private lineText!: Phaser.GameObjects.Text;
  private advanceHint!: InputHint;
  private continueHint!: InputHint;
  /** Parágrafos do narrador, já no lugar final (aparecem um por um com fade). */
  private narration: Phaser.GameObjects.Text[] = [];
  private narrationShown = false;
  private skipButton!: SkipButton;
  private typeTimer?: Phaser.Time.TimerEvent;
  private typingFull = '';
  private onTyped?: () => void;
  private lastAdvance = 0;

  constructor() {
    super('ChapterIntroScene');
  }

  init(data: ChapterIntroData): void {
    this.chapter = data?.chapter ?? 2;
    this.narrationOnly = data?.part === 'narration';
    this.script = CHAPTER_INTROS[this.chapter] ?? { imageCount: 0, lines: [], narration: [] };
    this.phase = 'busy';
    this.lineIndex = -1;
    this.currentImage = 0;
    this.activeIsA = true;
    this.typeTimer = undefined;
    this.typingFull = '';
    this.onTyped = undefined;
    this.lastAdvance = 0;
    this.narration = [];
    this.narrationShown = false;
  }

  preload(): void {
    // Trilhas da abertura: só agora (não pesam no carregamento inicial do jogo)
    for (const [key, file] of Object.entries(LAZY_BGM_FILES)) {
      if (!this.cache.audio.exists(key)) this.load.audio(key, file);
    }
    if (this.narrationOnly) return;
    for (let i = 1; i <= this.script.imageCount; i++) {
      const key = introImageKey(this.chapter, i);
      if (!this.textures.exists(key)) this.load.image(key, `assets/scenes/chapter${this.chapter}/IntroChap${this.chapter}_${i}.jpg`);
    }
  }

  create(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor(T.black);
    SoundManager.getInstance().setScene(this);
    // Na volta da travessia, a música dela continua tocando por baixo da narração
    if (!this.narrationOnly) {
      if (this.script.music) MusicDirector.getInstance().setMusicState(this.script.music, 'ChapterIntroScene falas');
      else SoundManager.getInstance().playSpookyMusic(3000);
    }

    // Duas camadas de fundo para trocar de imagem com fade (começam invisíveis: tela preta)
    this.bgA = this.add.image(width / 2, height / 2, '__DEFAULT').setAlpha(0).setDepth(0);
    this.bgB = this.add.image(width / 2, height / 2, '__DEFAULT').setAlpha(0).setDepth(1);

    this.box = this.createBox();
    this.box.setVisible(false);

    this.continueHint = new InputHint(this, width / 2, height - 70, ['advance', { text: 'CONTINUAR ▶' }], {
      glyphHeight: 30,
      fontSize: 16,
      color: INPUT_HINT_THEME.prompt,
      align: 'center',
    });
    this.continueHint.container.setDepth(60).setVisible(false);
    this.tweens.add({ targets: this.continueHint.container, alpha: 0.35, duration: 600, yoyo: true, repeat: -1 });

    this.narration = this.createNarration();

    this.skipButton = new SkipButton(this, 'PULAR', () => this.skip(), 100);

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.skipButton.containsPointer(pointer)) return;
      this.advance();
    });
    const kb = this.input.keyboard;
    if (kb) {
      for (const code of [Phaser.Input.Keyboard.KeyCodes.SPACE, Phaser.Input.Keyboard.KeyCodes.ENTER, Phaser.Input.Keyboard.KeyCodes.E]) {
        kb.addKey(code).on('down', () => this.advance());
      }
      kb.addKey(Phaser.Input.Keyboard.KeyCodes.ESC).on('down', () => this.skip());
    }

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());

    if (this.narrationOnly) this.startNarration();
    else this.time.delayedCall(OPENING_DARK_MS, () => this.nextLine());
  }

  update(): void {
    if (this.phase === 'leaving') return;
    const nav = GamepadManager.getInstance().getMenuNavigation(this);
    if (nav.confirm) this.advance();
    else if (nav.cancel) this.skip();
  }

  // --- Falas ----------------------------------------------------------------------------------

  private nextLine(): void {
    this.lineIndex++;
    const line = this.script.lines[this.lineIndex];
    if (!line) {
      this.showContinue();
      return;
    }
    if (line.image !== this.currentImage && line.image > 0) {
      // Caixa some enquanto a imagem nova entra; a fala começa quando ela termina de aparecer
      const fadeMs = this.currentImage === 0 ? FIRST_IMAGE_FADE_MS : NEXT_IMAGE_FADE_MS;
      this.phase = 'busy';
      this.box.setVisible(false);
      this.showImage(line.image, fadeMs, () => this.sayLine(this.lineIndex));
      return;
    }
    this.sayLine(this.lineIndex);
  }

  private sayLine(index: number): void {
    const line = this.script.lines[index];
    if (!line) return;
    const isLast = index === this.script.lines.length - 1;
    this.phase = 'line';
    this.box.setVisible(true);
    this.lineText.setColor(isLast ? T.shoutText : T.lineText);
    this.lineText.setFontStyle(isLast ? 'bold' : 'normal');
    SoundManager.getInstance().playDialogueVoice('nixy');
    if (isLast) {
      SoundManager.getInstance().playRageBoom();
      this.cameras.main.shake(380, 0.014);
    }
    this.typeInto(this.lineText, line.text, TYPE_MS);
  }

  private showImage(n: number, fadeMs: number, onShown: () => void): void {
    const key = introImageKey(this.chapter, n);
    this.currentImage = n;
    const next = this.activeIsA ? this.bgB : this.bgA;
    const prev = this.activeIsA ? this.bgA : this.bgB;
    if (!this.textures.exists(key)) {
      onShown();
      return;
    }
    this.tweens.killTweensOf(next);
    next.setTexture(key).setAlpha(0).setDepth(2);
    prev.setDepth(1);
    const { width, height } = this.scale;
    const base = Math.max(width / next.width, height / next.height);
    next.setScale(base).setPosition(width / 2, height / 2);
    this.tweens.add({
      targets: next,
      scale: base * (1 + DRIFT.scale),
      duration: DRIFT.ms,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
    this.tweens.add({
      targets: next,
      alpha: 1,
      duration: fadeMs,
      ease: 'Sine.easeInOut',
      onComplete: () => {
        this.tweens.killTweensOf(prev);
        prev.setAlpha(0);
        this.activeIsA = !this.activeIsA;
        onShown();
      },
    });
  }

  // --- Continuar e narração -------------------------------------------------------------------

  private showContinue(): void {
    this.phase = 'continue';
    this.box.setVisible(false);
    this.continueHint.container.setVisible(true);
  }

  /** Depois das falas: a travessia das pedras, que volta aqui para a narração. */
  private goToCrossing(): void {
    this.phase = 'leaving';
    this.continueHint.container.setVisible(false);
    this.skipButton.setVisible(false);
    SoundManager.getInstance().playMenuClick();
    this.cameras.main.fadeOut(BLACK_FADE_MS, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('CrossingScene', { chapter: this.chapter });
    });
  }

  private startNarration(): void {
    this.phase = 'busy';
    this.continueHint.container.setVisible(false);
    if (!this.narrationOnly) SoundManager.getInstance().playMenuClick();
    // A imagem some no preto e o narrador entra no centro
    const shown = [this.bgA, this.bgB].filter((img) => img.alpha > 0);
    this.tweens.add({
      // Vindo da travessia a tela já está preta: só uma pausa curta antes do texto
      targets: shown.length > 0 ? shown : { v: 0 },
      alpha: 0,
      duration: shown.length > 0 ? BLACK_FADE_MS * 1.6 : BLACK_FADE_MS,
      ease: 'Sine.easeIn',
      onComplete: () => {
        this.phase = 'narration';
        this.narrationShown = true;
        this.narration.forEach((text, i) => {
          this.tweens.add({
            targets: text,
            alpha: 1,
            delay: i * NARRATION.gapMs,
            duration: NARRATION.fadeMs,
            ease: 'Sine.easeOut',
            onStart: () => SoundManager.getInstance().playDialogueVoice('narrator'),
            onComplete: () => {
              if (i === this.narration.length - 1) this.endNarration();
            },
          });
        });
      },
    });
  }

  /** Toque durante a narração: mostra tudo de uma vez. */
  private endNarration(): void {
    if (this.phase !== 'narration') return;
    for (const text of this.narration) {
      this.tweens.killTweensOf(text);
      text.setAlpha(1);
    }
    this.phase = 'continue';
    this.continueHint.container.setVisible(true);
  }

  /** Parágrafos centralizados na tela, medidos já com o texto inteiro (nada pula ao aparecer). */
  private createNarration(): Phaser.GameObjects.Text[] {
    const { width, height } = this.scale;
    const texts = this.script.narration.map((paragraph) =>
      this.add.text(width / 2, 0, paragraph, {
        fontFamily: PIXEL_FONT,
        fontSize: '20px',
        color: T.narrationText,
        stroke: T.narrationStroke,
        strokeThickness: 3,
        align: 'center',
        lineSpacing: 12,
        wordWrap: { width: Math.min(NARRATION.maxWidth, width - 120), useAdvancedWrap: true },
      }).setOrigin(0.5, 0).setDepth(55).setAlpha(0),
    );
    const total = texts.reduce((sum, t) => sum + t.height, 0) + NARRATION.paragraphGap * (texts.length - 1);
    let y = Math.round(height / 2 - total / 2 - NARRATION.liftAboveCenter);
    for (const t of texts) {
      t.setY(y);
      y += t.height + NARRATION.paragraphGap;
    }
    return texts;
  }

  // --- Avançar --------------------------------------------------------------------------------

  private advance(): void {
    if (this.phase === 'busy' || this.phase === 'leaving') return;
    const now = this.time.now;
    if (now - this.lastAdvance < ADVANCE_DEBOUNCE_MS) return;
    this.lastAdvance = now;

    if (this.typeTimer) {
      this.finishTyping();
      return;
    }
    if (this.phase === 'line') {
      this.nextLine();
    } else if (this.phase === 'narration') {
      this.endNarration();
    } else if (this.phase === 'continue') {
      if (this.narrationShown) this.leave();
      else if (this.script.crossing) this.goToCrossing();
      else this.startNarration();
    }
  }

  private typeInto(target: Phaser.GameObjects.Text, full: string, delay: number, onDone?: () => void): void {
    this.typeTimer?.remove();
    target.setText('');
    this.typingFull = full;
    this.onTyped = () => {
      target.setText(full);
      onDone?.();
    };
    let i = 0;
    this.typeTimer = this.time.addEvent({
      delay,
      repeat: full.length - 1,
      callback: () => {
        i++;
        target.setText(full.substring(0, i));
        SoundManager.getInstance().playDialogueTypewriter(full[i - 1]);
        if (i >= full.length) this.finishTyping();
      },
    });
  }

  /** Mostra o texto inteiro de uma vez (toque durante a digitação). */
  private finishTyping(): void {
    this.typeTimer?.remove();
    this.typeTimer = undefined;
    const done = this.onTyped;
    this.onTyped = undefined;
    if (this.typingFull) done?.();
  }

  // --- Saída ----------------------------------------------------------------------------------

  private skip(): void {
    if (this.phase === 'leaving') return;
    // Pular a cena não pula a travessia das pedras na primeira vez (pedido do dono): vai direto
    // para ela. Depois de atravessar uma vez, o PULAR vai direto para a partida.
    if (this.script.crossing && !this.narrationOnly && !isMinigameCleared('crossing')) {
      this.typeTimer?.remove();
      this.typeTimer = undefined;
      this.goToCrossing();
      return;
    }
    SoundManager.getInstance().playMenuClick();
    this.leave(250);
  }

  private leave(fadeMs: number = BLACK_FADE_MS): void {
    if (this.phase === 'leaving') return;
    this.phase = 'leaving';
    this.typeTimer?.remove();
    this.typeTimer = undefined;
    this.skipButton.setVisible(false);
    this.continueHint.container.setVisible(false);
    SoundManager.getInstance().stopMusic(fadeMs);
    this.cameras.main.fadeOut(fadeMs, 0, 0, 0);
    this.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
      this.scene.start('GameScene', { mode: 'story', chapter: this.chapter });
    });
  }

  private cleanup(): void {
    this.typeTimer?.remove();
    this.typeTimer = undefined;
    this.input.removeAllListeners();
    this.input.keyboard?.removeAllKeys(true);
    this.time.removeAllEvents();
    // Imagens grandes: só servem aqui (memória de vídeo do iPhone)
    for (let i = 1; i <= this.script.imageCount; i++) {
      const key = introImageKey(this.chapter, i);
      if (this.textures.exists(key)) this.textures.remove(key);
    }
  }

  // --- Caixa de fala --------------------------------------------------------------------------

  /** Caixa inclinada no mesmo visual das outras cenas de história, com a plaqueta "NIXY". */
  private createBox(): Phaser.GameObjects.Container {
    const { width, height } = this.scale;
    const c = this.add.container((width - BOX.w) / 2, height - BOX.h - BOX.bottom).setDepth(50);
    const g = this.add.graphics();
    const s = BOX.slant;
    const quad = (dx: number, dy: number, inset: number): void => {
      g.beginPath();
      g.moveTo(dx + inset, dy - s + inset);
      g.lineTo(dx + BOX.w - inset, dy + inset);
      g.lineTo(dx + BOX.w - inset, dy + BOX.h - inset);
      g.lineTo(dx + inset, dy + BOX.h - s - inset);
      g.closePath();
    };
    g.fillStyle(T.boxShadow, T.boxShadowAlpha);
    quad(6, 6, 0);
    g.fillPath();
    g.fillStyle(T.boxFill, T.boxFillAlpha);
    quad(0, 0, 0);
    g.fillPath();
    g.lineStyle(3, T.boxEdge, 1);
    g.strokePath();
    g.lineStyle(1.5, T.boxAccent, 0.85);
    quad(0, 0, 4);
    g.strokePath();

    // Plaqueta do nome
    const nX = 25;
    const nY = -28 - s;
    const nW = 160;
    const nH = 34;
    g.fillStyle(T.nameplate, 1);
    g.beginPath();
    g.moveTo(nX, nY);
    g.lineTo(nX + nW, nY - 4);
    g.lineTo(nX + nW - 12, nY + nH);
    g.lineTo(nX - 10, nY + nH);
    g.closePath();
    g.fillPath();
    g.lineStyle(2.5, T.boxEdge, 1);
    g.strokePath();
    const name = this.add.text(nX + 16, nY + 6, 'NIXY', {
      fontFamily: PIXEL_FONT,
      fontSize: '16px',
      fontStyle: 'bold',
      color: T.nameText,
      stroke: T.nameStroke,
      strokeThickness: 3,
    });

    this.lineText = this.add.text(35, 22, '', {
      fontFamily: PIXEL_FONT,
      fontSize: '19px',
      color: T.lineText,
      stroke: T.lineStroke,
      strokeThickness: 3,
      wordWrap: { width: BOX.w - 75, useAdvancedWrap: true },
      lineSpacing: 8,
    });

    this.advanceHint = new InputHint(this, BOX.w - 25, BOX.h - 20, ['advance', { text: 'AVANÇAR ▶' }], {
      glyphHeight: 24,
      fontSize: 11,
      color: INPUT_HINT_THEME.prompt,
      align: 'right',
    });
    this.tweens.add({ targets: this.advanceHint.container, alpha: 0.3, duration: 500, yoyo: true, repeat: -1 });

    c.add([g, name, this.lineText, this.advanceHint.container]);
    return c;
  }
}
