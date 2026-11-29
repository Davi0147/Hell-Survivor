import Phaser from 'phaser';
import type { BaseCharacter } from '../entities/characters/BaseCharacter';
import { DASH_BALANCE } from '../config/balance';
import { planDashWings } from './dashWings';

/** Quanto tempo as asas ficam abertas antes de jogar para trás. */
const OPEN_MS = 60;
/** Some depois que a esquiva acaba. */
const FADE_MS = 200;
/** Ponto das costas onde as asas nascem, acima do centro do sprite (px). */
const BACK_OFFSET_Y = 8;

/**
 * Asas da esquiva (liberada no fim do Capítulo 3): aparecem só durante a esquiva, abrem, jogam
 * para trás e somem. Uma imagem só, reaproveitada a cada esquiva, seguindo a heroína.
 */
export class DashWingsFx {
  private readonly wings: Phaser.GameObjects.Image;
  private fade?: Phaser.Tweens.Tween;
  private pushTimer?: Phaser.Time.TimerEvent;
  private readonly onDashed = (): void => this.play();
  private readonly follow = (): void => this.syncPosition();

  constructor(private readonly scene: Phaser.Scene, private readonly player: BaseCharacter) {
    this.wings = scene.add.image(player.x, player.y, 'wings-open-front').setVisible(false);
    player.on('player-dashed', this.onDashed);
    scene.events.on(Phaser.Scenes.Events.POST_UPDATE, this.follow);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.destroy());
  }

  public destroy(): void {
    this.player.off('player-dashed', this.onDashed);
    this.scene.events.off(Phaser.Scenes.Events.POST_UPDATE, this.follow);
    this.pushTimer?.remove();
    this.fade?.stop();
    this.wings.destroy();
  }

  private play(): void {
    if (!this.scene.textures.exists('wings-open-front')) return;
    const plan = planDashWings(this.player.currentDirection);
    this.pushTimer?.remove();
    this.fade?.stop();
    this.scene.tweens.killTweensOf(this.wings);

    this.wings
      .setTexture(plan.open)
      .setFlipX(false)
      .setOrigin(0.5, 0.9)
      .setAlpha(1)
      .setScale(0.55)
      .setVisible(true);
    this.wings.setDepth(this.player.depth + (plan.inFront ? 0.5 : -0.5));
    this.syncPosition();

    // Abre de uma vez...
    this.scene.tweens.add({ targets: this.wings, scale: 1, duration: OPEN_MS, ease: 'Back.easeOut' });

    // ...joga para trás (só com um lado na esquiva; reta para cima/baixo só achata e estica)...
    this.pushTimer = this.scene.time.delayedCall(OPEN_MS, () => {
      if (plan.push) {
        this.wings.setTexture(plan.push).setFlipX(plan.flipPush).setOrigin(plan.flipPush ? 0.85 : 0.15, 0.9).setScale(1);
      } else {
        this.scene.tweens.add({ targets: this.wings, scaleX: 1.12, scaleY: 0.82, duration: DASH_BALANCE.durationMs - OPEN_MS });
      }
    });

    // ...e some quando a esquiva acaba
    this.fade = this.scene.tweens.add({
      targets: this.wings,
      alpha: 0,
      delay: DASH_BALANCE.durationMs,
      duration: FADE_MS,
      onComplete: () => this.wings.setVisible(false),
    });
  }

  private syncPosition(): void {
    if (!this.wings.visible) return;
    this.wings.setPosition(this.player.x, this.player.y + BACK_OFFSET_Y);
  }
}
