import Phaser from 'phaser';
import { FONTS, MODAL_THEME, UI_FOCUS, UI_TITLE } from '../config/theme';
import { SoundManager } from '../systems/SoundManager';
import { isTouchDevice } from './deviceInfo';
import { InputHint } from './InputHint';

export interface IDialogButton {
  label: string;
  onClick: () => void;
}

/**
 * Janela por cima do menu de pausa: explicação de um bônus/arma ou confirmação de uma ação
 * (Reiniciar, Menu). No padrão único de UI (DESIGN_SYSTEM §0.1): véu mais escuro e conteúdo
 * solto, sem caixa; as opções são texto com a seta do menu, cor de fogo e traço.
 * Só existe uma aberta por vez. Fecha clicando fora, com ESC/B ou (explicação) confirmando.
 */
export class PauseDialog {
  private popup?: Phaser.GameObjects.Container;
  private renders: Array<(active: boolean) => void> = [];
  private actions: Array<() => void> = [];
  private selected = 0;
  private arrowTween?: Phaser.Tweens.Tween;

  constructor(
    private readonly host: Phaser.Scene,
    /** Chamado depois de fechar (o menu usa para segurar o ESC que fechou). */
    private readonly onClosed: () => void
  ) {}

  public get isOpen(): boolean {
    return this.popup !== undefined;
  }

  /** Ícone grande no topo, nome, valor e explicação. */
  public openInfo(parent: Phaser.GameObjects.Container, iconKey: string, title: string, subtitle: string, body: string): void {
    const shell = this.openShell(parent);
    if (!shell) return;
    const { popup, cx, cy, z } = shell;
    const t = MODAL_THEME.pause;

    const iconY = cy - 110 * z;
    if (this.host.textures?.exists(iconKey)) {
      // Cabe em 84x84 sem esticar (os ícones dos talismãs não são quadrados)
      const icon = this.host.add.image(cx, iconY, iconKey);
      const box = 84 * z;
      icon.setScale(Math.min(box / (icon.width || box), box / (icon.height || box)));
      popup.add(icon);
    }

    popup.add(this.text(cx, iconY + 76 * z, title, 22 * z, UI_TITLE.color, UI_TITLE.stroke, 5 * z));
    popup.add(this.text(cx, iconY + 106 * z, subtitle, 13 * z, t.subtitleColor));
    popup.add(this.text(cx, iconY + 150 * z, body, 13 * z, UI_FOCUS.textIdle).setWordWrapWidth(560 * z).setAlign('center'));
    this.buildOptions(popup, cx, cy + 150 * z, z, [{ label: 'FECHAR', onClick: () => undefined }]);
  }

  /** Pergunta com opções lado a lado; a primeira (a segura) começa selecionada. */
  public openConfirm(parent: Phaser.GameObjects.Container, title: string, body: string, buttons: IDialogButton[]): void {
    const shell = this.openShell(parent);
    if (!shell) return;
    const { popup, cx, cy, z } = shell;

    popup.add(this.text(cx, cy - 80 * z, title, 26 * z, UI_TITLE.color, UI_TITLE.stroke, 6 * z));
    popup.add(this.text(cx, cy - 10 * z, body, 13 * z, UI_FOCUS.textIdle).setWordWrapWidth(560 * z).setAlign('center'));
    this.buildOptions(popup, cx, cy + 80 * z, z, buttons);
  }

  /** Teclado e controle com a janela aberta. Devolve true se a janela tratou a tecla. */
  public handleInput(left: boolean, right: boolean, confirm: boolean, cancel: boolean): boolean {
    if (!this.popup) return false;
    if (cancel) {
      this.close();
    } else if (left) {
      this.select((this.selected - 1 + this.renders.length) % this.renders.length);
    } else if (right) {
      this.select((this.selected + 1) % this.renders.length);
    } else if (confirm) {
      this.activate(this.selected);
    }
    return true;
  }

  public close(): void {
    if (!this.popup) return;
    SoundManager.getInstance().playMenuClick();
    this.popup.destroy();
    this.reset();
    this.onClosed();
  }

  /** O container pai foi destruído junto com o menu: só esquece a referência. */
  public reset(): void {
    this.arrowTween?.stop();
    this.arrowTween = undefined;
    this.popup = undefined;
    this.renders = [];
    this.actions = [];
    this.selected = 0;
  }

  /** Opções em texto lado a lado: a escolhida fica cor de fogo, com seta e traço. */
  private buildOptions(popup: Phaser.GameObjects.Container, cx: number, y: number, z: number, buttons: IDialogButton[]): void {
    // Par centralizado e próximo, como no Fim da Jornada
    const gap = 230 * z;
    const startX = cx - ((buttons.length - 1) * gap) / 2;
    const underline = this.host.add.graphics();
    const arrow = this.host.textures?.exists('ui-menu-arrow')
      ? this.host.add.image(0, y, 'ui-menu-arrow').setScale(0.75 * z).setOrigin(1, 0.5)
      : this.text(0, y, '▶', 18 * z, UI_FOCUS.textActive).setOrigin(1, 0.5);
    popup.add([underline, arrow]);

    buttons.forEach((b, i) => {
      const x = startX + i * gap;
      const label = this.text(x, y, b.label, 18 * z, UI_FOCUS.textIdle, UI_FOCUS.strokeIdle, 4 * z);
      popup.add(label);
      const zone = this.host.add.zone(x, y, Math.max(label.width + 80 * z, 220 * z), 56 * z).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => this.select(i));
      zone.on('pointerdown', () => this.activate(i));
      popup.add(zone);
      this.renders.push((active) => {
        label.setColor(active ? UI_FOCUS.textActive : UI_FOCUS.textIdle);
        if (!active) return;
        const lx = x - label.width / 2;
        underline.clear();
        underline.fillStyle(UI_FOCUS.outlineNum, 1);
        underline.fillRect(Math.round(lx), Math.round(y + label.height / 2 + 1), Math.round(label.width), Math.max(3, Math.round(3 * z)));
        this.arrowTween?.stop();
        arrow.setPosition(lx - 10 * z, y);
        this.arrowTween = this.host.tweens.add({ targets: arrow, x: lx - 4 * z, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      });
      this.actions.push(b.onClick);
    });
    this.select(0, true);
  }

  private select(i: number, silent = false): void {
    if (i !== this.selected && !silent) SoundManager.getInstance().playMenuHover();
    this.selected = i;
    this.renders.forEach((r, j) => r(j === i));
  }

  private activate(i: number): void {
    const action = this.actions[i];
    this.close();
    action?.();
  }

  /** Véu mais escuro por cima da pausa; clicar fora das opções fecha. */
  private openShell(parent: Phaser.GameObjects.Container):
    { popup: Phaser.GameObjects.Container; cx: number; cy: number; z: number } | undefined {
    if (this.popup) return undefined;
    const { width, height } = this.host.scale;
    const cx = width / 2;
    const cy = height / 2;
    const z = isTouchDevice(this.host) ? 1.35 : 1;
    const popup = this.host.add.container(0, 0);
    this.popup = popup;
    parent.add(popup);

    // Opaco: a pausa por trás (lista, sublinhado, barras) não pode vazar no texto daqui
    const shade = this.host.add.rectangle(cx, cy, width, height, MODAL_THEME.backdropColor, 1);
    shade.setInteractive();
    shade.on('pointerdown', () => this.close());
    popup.add(shade);
    // Dicas próprias da janela, do aparelho em uso (a da pausa fica escondida atrás do véu)
    popup.add(new InputHint(this.host, cx, height - 28, ['navigate', { text: 'ESCOLHER' }, 'confirm', { text: 'CONFIRMAR' }, 'back', { text: 'VOLTAR' }], {
      glyphHeight: Math.round(22 * z), fontSize: Math.round(10 * z), align: 'center',
    }).container);
    return { popup, cx, cy, z };
  }

  private text(x: number, y: number, value: string, size: number, color: string,
    stroke: string = MODAL_THEME.pause.textStroke, thickness = 3): Phaser.GameObjects.Text {
    return this.host.add.text(x, y, value, {
      fontFamily: FONTS.body,
      fontSize: `${Math.round(size)}px`,
      fontStyle: 'bold',
      color,
      stroke,
      strokeThickness: Math.round(thickness)
    }).setOrigin(0.5, 0.5);
  }
}
