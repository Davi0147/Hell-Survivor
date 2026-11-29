import Phaser from 'phaser';
import { CHAPTER3_ENDING_THEME as T, COLORS, FONTS, FX_COLORS } from '../config/theme';
import { CHAPTER3_REWARD_TEXT as TXT } from '../config/dialogues';
import { InputHint } from './InputHint';
import { INPUT_DEVICE_CHANGED, InputDeviceTracker } from '../systems/InputDeviceTracker';
import { SoundManager } from '../systems/SoundManager';

/** Tempo mínimo na tela antes de aceitar o "entendi" (ninguém pula sem querer). */
const MIN_READ_MS = 1200;

/**
 * Aviso no meio da tela de que a esquiva foi liberada (fim do Capítulo 3): explica o que ela
 * faz, mostra o botão do aparelho em uso (no celular, o próprio botão da tela) e espera o
 * jogador confirmar. Sem placa de fundo (padrão do projeto): o texto se segura no contorno e
 * a imagem atrás é escurecida.
 */
export class DashUnlockNotice {
  private readonly root: Phaser.GameObjects.Container;
  private readonly keyHint: InputHint;
  private readonly touchRow: Phaser.GameObjects.Container;
  private readonly confirmHint: InputHint;
  private readonly shownAt: number;
  private closed = false;

  constructor(private readonly scene: Phaser.Scene, private readonly onClose: () => void) {
    const { width, height } = scene.scale;
    const cx = width / 2;
    this.shownAt = scene.time.now;
    this.root = scene.add.container(0, 0).setDepth(120).setAlpha(0);

    const dim = scene.add.rectangle(cx, height / 2, width, height, T.dim, T.dimAlpha);
    this.root.add(dim);

    const title = scene.add.text(cx, height * 0.27, TXT.unlockTitle, {
      fontFamily: FONTS.display,
      fontSize: '52px',
      color: T.unlockTitle,
      stroke: COLORS.strokeBlack,
      strokeThickness: 7,
    }).setOrigin(0.5);
    this.root.add(title);

    const body = scene.add.text(cx, height * 0.4, TXT.unlockBody, {
      fontFamily: FONTS.body,
      fontSize: '17px',
      color: T.unlockBody,
      stroke: COLORS.strokeBlack,
      strokeThickness: 4,
      align: 'center',
      wordWrap: { width: 760, useAdvancedWrap: true },
      lineSpacing: 6,
    }).setOrigin(0.5);
    this.root.add(body);

    const modes = scene.add.text(cx, height * 0.52, TXT.unlockModes, {
      fontFamily: FONTS.body,
      fontSize: '15px',
      color: T.unlockModes,
      stroke: COLORS.strokeBlack,
      strokeThickness: 4,
      align: 'center',
      wordWrap: { width: 760, useAdvancedWrap: true },
    }).setOrigin(0.5);
    this.root.add(modes);

    // Teclado e controle: ícone do botão + "ESQUIVAR" (troca sozinho com o aparelho)
    const howY = height * 0.64;
    this.keyHint = new InputHint(scene, cx, howY, ['dash', { text: TXT.unlockHow }], {
      glyphHeight: 40,
      fontSize: 20,
      color: T.unlockHow,
      align: 'center',
    });
    this.root.add(this.keyHint.container);

    // Celular: o próprio botão da tela (mesma arte e cor do botão de esquiva do jogo)
    this.touchRow = scene.add.container(cx, howY);
    const btn = scene.add.image(-70, 0, 'touch-sprint').setDisplaySize(64, 64).setTint(FX_COLORS.dashButton);
    const label = scene.add.text(-24, 0, TXT.unlockHow, {
      fontFamily: FONTS.body,
      fontSize: '20px',
      color: T.unlockHow,
      stroke: COLORS.strokeBlack,
      strokeThickness: 4,
    }).setOrigin(0, 0.5);
    this.touchRow.add([btn, label]);
    this.root.add(this.touchRow);

    this.confirmHint = new InputHint(scene, cx, height * 0.8, ['confirm', { text: TXT.unlockConfirm }], {
      glyphHeight: 30,
      fontSize: 18,
      color: T.unlockConfirm,
      align: 'center',
    });
    this.root.add(this.confirmHint.container);
    scene.tweens.add({ targets: this.confirmHint.container, alpha: 0.4, duration: 550, yoyo: true, repeat: -1 });

    // Toque/clique: no "entendi" (área generosa para o dedo)
    const zone = scene.add.zone(cx, height * 0.8, 360, 70).setInteractive({ useHandCursor: true });
    zone.on('pointerdown', () => this.confirm());
    this.root.add(zone);

    const tracker = InputDeviceTracker.getInstance();
    tracker.on(INPUT_DEVICE_CHANGED, this.syncDevice, this);
    this.root.once(Phaser.GameObjects.Events.DESTROY, () => tracker.off(INPUT_DEVICE_CHANGED, this.syncDevice, this));
    this.syncDevice();

    SoundManager.getInstance().playWeaponEvolve();
    title.setScale(2.4);
    scene.tweens.add({ targets: this.root, alpha: 1, duration: 300 });
    scene.tweens.add({
      targets: title,
      scale: 1,
      duration: 260,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        SoundManager.getInstance().playStampImpact();
        scene.cameras.main.shake(200, 0.012);
      },
    });
  }

  /** Enter/Espaço/A ou o toque no "entendi". Ignora até dar tempo de ler. */
  public confirm(): void {
    if (this.closed || this.scene.time.now - this.shownAt < MIN_READ_MS) return;
    this.closed = true;
    SoundManager.getInstance().playMenuClick();
    this.scene.tweens.add({
      targets: this.root,
      alpha: 0,
      duration: 300,
      onComplete: () => {
        this.root.destroy();
        this.onClose();
      },
    });
  }

  private syncDevice(): void {
    const touch = InputDeviceTracker.getInstance().device === 'touch';
    this.keyHint.container.setVisible(!touch);
    this.touchRow.setVisible(touch);
  }
}
