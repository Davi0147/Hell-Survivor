import Phaser from 'phaser';
import { SKULL_ARRIVAL_BALANCE as B } from '../config/balance';
import { SKULL_RACE_THEME as T } from '../config/theme';
import { CHAPTER_OPENING_DIALOGUE } from '../config/dialogues';
import type { DialogueLine } from './DialogueSystem';
import { SoundManager } from './SoundManager';
import { AZAZEL_SKULL as SKULL, SKULL_CHOMP as CHOMP } from './azazelSkullArt';
import type { BaseCharacter } from '../entities/characters/BaseCharacter';

/** O que a chegada precisa da cena da partida. */
export interface ISkullArrivalContext {
  readonly add: Phaser.GameObjects.GameObjectFactory;
  readonly tweens: Phaser.Tweens.TweenManager;
  readonly time: Phaser.Time.Clock;
  readonly cameras: Phaser.Cameras.Scene2D.CameraManager;
  readonly load: Phaser.Loader.LoaderPlugin;
  readonly textures: Phaser.Textures.TextureManager;
  readonly player: BaseCharacter & { updateNixy(dx: number, dy: number, sprint: boolean, delta: number): void };
  playDialogue(lines: DialogueLine[], onComplete: () => void): void;
  setHUDVisible(visible: boolean): void;
}

/** Do centro do sprite da Nixy até os pés, em px do mundo (quadro de 64, pés em 60). */
const NIXY_FEET_BELOW_CENTER = 28;
/** Arte não carregou a tempo: pula a cena e vai direto para a conversa. */
const LOAD_TIMEOUT_MS = 4000;

type Step = 'idle' | 'loading' | 'ride' | 'jump' | 'leave' | 'talking' | 'done';

/**
 * Chegada do Capítulo 3 (pedido do dono): a cabeça do Azazel atravessa a tela da esquerda para a
 * direita com a Nixy (sprite normal da partida) em pé no crânio, abrindo e fechando a boca. No
 * meio da tela ela pula para o chão, a caveira segue e some, e começa a conversa de abertura.
 */
export class SkullArrivalSystem {
  private step: Step = 'idle';
  private skull?: Phaser.GameObjects.Image;
  private shadow?: Phaser.GameObjects.Ellipse;
  private chompTimer?: Phaser.Time.TimerEvent;
  private mouthOpen = false;
  private wobble = { angle: 0, lift: 0 };
  private bob = 0;
  private spawn = { x: 0, y: 0 };
  private feetY = 0;
  private halfView = 0;
  private readonly timers: Phaser.Time.TimerEvent[] = [];

  constructor(private readonly ctx: ISkullArrivalContext, private readonly onCombatStart: () => void) {}

  /** Enquanto a cena roda, a partida não roda mais nada (`GameScene.update` só chama `update`). */
  public get isCutscene(): boolean {
    return this.step !== 'idle' && this.step !== 'talking' && this.step !== 'done';
  }

  public start(): void {
    const p = this.ctx.player;
    this.spawn = { x: p.x, y: p.y };
    this.feetY = p.y + NIXY_FEET_BELOW_CENTER;
    const cam = this.ctx.cameras.main;
    this.halfView = cam.width / cam.zoom / 2;
    cam.stopFollow();
    cam.centerOn(p.x, p.y);
    p.setAlpha(0);
    this.ctx.setHUDVisible(false);
    this.step = 'loading';

    const missing = [SKULL.open, SKULL.closed].filter((a) => !this.ctx.textures.exists(a.key));
    if (missing.length === 0) {
      this.begin();
      return;
    }
    // A arte da caveira só serve aqui e na corrida: carrega na hora
    let settled = false;
    const go = (ok: boolean): void => {
      if (settled || this.step !== 'loading') return;
      settled = true;
      if (ok && [SKULL.open, SKULL.closed].every((a) => this.ctx.textures.exists(a.key))) this.begin();
      else this.talk();
    };
    for (const a of missing) this.ctx.load.image(a.key, a.file);
    this.ctx.load.once(Phaser.Loader.Events.COMPLETE, () => go(true));
    this.ctx.load.start();
    this.later(LOAD_TIMEOUT_MS, () => go(false));
  }

  private begin(): void {
    const p = this.ctx.player;
    const s = B.skullScale;
    const startX = this.spawn.x - this.seatOffset().x - this.halfView - SKULL.w * s;
    this.skull = this.ctx.add.image(startX, this.feetY - B.hover, SKULL.closed.key).setOrigin(0.5, 1).setScale(s).setDepth(p.depth - 1);
    this.shadow = this.ctx.add.ellipse(startX, this.feetY, 40 * s, 7 * s, T.shadow, T.shadowAlpha).setDepth(4);
    this.chompTimer = this.ctx.time.addEvent({ delay: CHOMP.ms, loop: true, callback: () => this.chomp() });
    p.setAlpha(1);
    p.currentDirection = 'east';
    this.ctx.cameras.main.fadeIn(B.fadeInMs, 0, 0, 0);
    this.step = 'ride';
    this.placeRider();
  }

  /** Onde ficam os pés dela em relação ao ponto de apoio da caveira (meio de baixo). */
  private seatOffset(): { x: number; y: number } {
    const s = B.skullScale;
    return { x: (SKULL.seat.x - SKULL.w / 2) * s, y: (SKULL.seat.y - SKULL.h) * s };
  }

  private chomp(): void {
    if (!this.skull) return;
    this.mouthOpen = !this.mouthOpen;
    this.skull.setTexture(this.mouthOpen ? SKULL.open.key : SKULL.closed.key);
    this.ctx.tweens.killTweensOf(this.wobble);
    this.wobble.angle = 0;
    this.wobble.lift = 0;
    this.ctx.tweens.add({
      targets: this.wobble,
      angle: this.mouthOpen ? -CHOMP.angle : CHOMP.angle * 0.6,
      lift: 3,
      duration: CHOMP.wobbleMs,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
  }

  public update(delta: number): void {
    const p = this.ctx.player;
    if (this.step === 'loading') {
      p.updateNixy(0, 0, false, delta);
      return;
    }
    if (!this.skull) return;
    this.bob += delta;
    this.skull.x += (B.speed * delta) / 1000;
    const bob = Math.sin((this.bob / B.bob.ms) * Math.PI * 2) * B.bob.px;
    this.skull.setY(this.feetY - B.hover + bob - this.wobble.lift).setAngle(this.wobble.angle);
    this.shadow?.setX(this.skull.x + 10 * B.skullScale);

    if (this.step === 'ride') {
      this.placeRider();
      p.updateNixy(0, 0, false, delta);
      // Pula um pouco antes do ponto de nascer, para pousar exatamente nele
      if (p.x >= this.spawn.x - B.jumpForward) this.jumpOff();
    } else {
      p.updateNixy(0, 0, false, delta);
    }

    if (this.step === 'leave' && this.skull.x - (SKULL.w * B.skullScale) / 2 > this.spawn.x + this.halfView) {
      this.chompTimer?.remove();
      this.skull.destroy();
      this.skull = undefined;
      this.shadow?.destroy();
      this.shadow = undefined;
      this.step = 'talking';
      this.later(B.beforeDialogueMs, () => this.talk());
    }
  }

  /** Pés dela no crânio, acompanhando o tranco da mordida. */
  private placeRider(): void {
    if (!this.skull) return;
    const seat = this.seatOffset();
    const rad = Phaser.Math.DegToRad(this.skull.angle);
    const x = this.skull.x + seat.x * Math.cos(rad) - seat.y * Math.sin(rad);
    const y = this.skull.y + seat.x * Math.sin(rad) + seat.y * Math.cos(rad);
    this.moveTo(x, y - NIXY_FEET_BELOW_CENTER);
  }

  private moveTo(x: number, y: number): void {
    const p = this.ctx.player;
    p.setPosition(x, y);
    (p.body as Phaser.Physics.Arcade.Body | null)?.reset(x, y);
  }

  /** Salto em arco da caveira até o chão; a caveira segue em frente. */
  private jumpOff(): void {
    this.step = 'jump';
    const p = this.ctx.player;
    const from = { x: p.x, y: p.y };
    const to = { x: this.spawn.x, y: this.spawn.y };
    const t = { v: 0 };
    SoundManager.getInstance().playDash();
    this.ctx.tweens.add({
      targets: t,
      v: 1,
      duration: B.jumpMs,
      ease: 'Linear',
      onUpdate: () => {
        const arc = B.jumpArc * 4 * t.v * (1 - t.v);
        this.moveTo(Phaser.Math.Linear(from.x, to.x, t.v), Phaser.Math.Linear(from.y, to.y, t.v) - arc);
      },
      onComplete: () => {
        this.moveTo(to.x, to.y);
        SoundManager.getInstance().playStampImpact();
        this.ctx.cameras.main.shake(140, 0.004);
        this.step = 'leave';
      },
    });
  }

  /** Câmera volta a seguir a Nixy, a HUD volta e começa a conversa. */
  private talk(): void {
    this.step = 'talking';
    const p = this.ctx.player;
    p.setAlpha(1);
    this.moveTo(this.spawn.x, this.spawn.y);
    this.ctx.cameras.main.startFollow(p, true, 1, 1);
    this.ctx.setHUDVisible(true);
    this.ctx.playDialogue(CHAPTER_OPENING_DIALOGUE[3], () => {
      this.step = 'done';
      this.onCombatStart();
    });
  }

  private later(ms: number, fn: () => void): void {
    this.timers.push(this.ctx.time.delayedCall(ms, fn));
  }

  public destroy(): void {
    for (const t of this.timers) t.remove();
    this.timers.length = 0;
    this.chompTimer?.remove();
    this.skull?.destroy();
    this.shadow?.destroy();
    this.step = 'done';
  }
}
