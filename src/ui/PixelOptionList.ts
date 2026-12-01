import Phaser from 'phaser';
import { FONTS, UI_FOCUS, UI_VOLUME } from '../config/theme';
import { SoundManager } from '../systems/SoundManager';
import { drawPixelFrame } from './pixelFrame';

export type OptionNav = 'up' | 'down' | 'left' | 'right' | 'confirm';

export interface OptionRow {
  label: string;
  /** Enter / A / toque na linha. */
  onConfirm?: () => void;
  /** ◀ ▶ (setas, direcional ou toque nas setinhas da linha). Linha com ajuste mostra a barra. */
  onAdjust?: (dir: -1 | 1) => void;
  /** Valor 0..1 da barra e texto ao lado (ex.: "60%"). */
  getValue?: () => number;
  formatValue?: (v: number) => string;
  /** Cor da barra (padrão: fogo). */
  barColor?: number;
}

export interface OptionListOptions {
  x: number;
  y: number;
  /** Escala da lista (1 no computador; maior no celular, onde o jogo inteiro é encolhido). */
  zoom: number;
  rows: OptionRow[];
  /** Largura total da linha com barra (rótulo à esquerda, barra e valor à direita). */
  rowWidth?: number;
}

export interface OptionList {
  nav(action: OptionNav): void;
  select(index: number): void;
  readonly objects: Phaser.GameObjects.GameObject[];
}

const BASE = { font: 18, gap: 64, barW: 220, barH: 20, block: 4, arrowGap: 26, press: 110 } as const;

/**
 * Lista vertical de opções do padrão único de UI (DESIGN_SYSTEM §0.1): sem caixas, só texto
 * sobre o véu. A escolhida fica cor de fogo, com a seta do menu e um traço em pixel; apertar
 * afunda o texto 2 px. Linhas com ajuste ganham uma barra em blocos e setas ◀ ▶ tocáveis.
 * Mouse, toque, teclado e controle movem a mesma seleção.
 */
export function createOptionList(scene: Phaser.Scene, opts: OptionListOptions): OptionList {
  const z = opts.zoom;
  const font = Math.round(BASE.font * z);
  const gap = Math.round(BASE.gap * z);
  const block = Math.max(4, Math.round(BASE.block * z));
  const barW = Math.round((BASE.barW * z) / block) * block;
  const barH = Math.round((BASE.barH * z) / block) * block;
  const hasBars = opts.rows.some((r) => r.onAdjust);
  const rowW = opts.rowWidth ?? (hasBars ? Math.round(560 * z) : 0);
  const labelX = hasBars ? opts.x - rowW / 2 : opts.x;
  const objects: Phaser.GameObjects.GameObject[] = [];

  const arrow = scene.textures.exists('ui-menu-arrow')
    ? scene.add.image(0, 0, 'ui-menu-arrow').setScale(0.75 * z)
    : scene.add.text(0, 0, '▶', { fontFamily: FONTS.body, fontSize: `${font}px`, color: UI_FOCUS.textActive });
  const underline = scene.add.graphics();
  objects.push(underline, arrow);
  let arrowTween: Phaser.Tweens.Tween | undefined;
  let selected = 0;
  let pressing = false;

  interface Built { label: Phaser.GameObjects.Text; bar?: Phaser.GameObjects.Graphics; value?: Phaser.GameObjects.Text; y: number; drawBar?: () => void }
  const built: Built[] = opts.rows.map((row, i) => {
    const y = Math.round(opts.y + i * gap);
    const label = scene.add.text(labelX, y, row.label, {
      fontFamily: FONTS.body,
      fontSize: `${font}px`,
      fontStyle: 'bold',
      color: UI_FOCUS.textIdle,
      stroke: UI_FOCUS.strokeIdle,
      strokeThickness: Math.max(3, Math.round(3 * z)),
    }).setOrigin(hasBars ? 0 : 0.5, 0.5);
    objects.push(label);
    const entry: Built = { label, y };

    // Zona larga: a linha inteira responde ao mouse e ao dedo
    const zoneW = hasBars ? rowW + 80 * z : Math.max(label.width + 120 * z, 320 * z);
    const zone = scene.add.zone(opts.x, y, zoneW, gap * 0.9).setInteractive({ useHandCursor: true });
    zone.on('pointerover', () => select(i));
    zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      select(i);
      if (row.onAdjust) {
        // Toque/clique na metade esquerda da barra diminui, na direita aumenta
        const barCenter = opts.x + rowW / 2 - barW / 2 - 70 * z;
        if (Math.abs(pointer.x - barCenter) < barW / 2 + 60 * z) row.onAdjust(pointer.x < barCenter ? -1 : 1);
        entry.drawBar?.();
        return;
      }
      confirm();
    });
    objects.push(zone);

    if (row.onAdjust && row.getValue) {
      const barRight = opts.x + rowW / 2 - 70 * z;
      const barX = Math.round(barRight - barW);
      const barY = Math.round(y - barH / 2);
      const bar = scene.add.graphics();
      // Valor depois da seta ▶ (antes ele encostava nela)
      const value = scene.add.text(barRight + (BASE.arrowGap + 18) * z, y, '', {
        fontFamily: FONTS.body,
        fontSize: `${font}px`, fontStyle: 'bold', color: UI_FOCUS.textIdle, stroke: UI_FOCUS.strokeIdle, strokeThickness: 3,
      }).setOrigin(0, 0.5);
      const left = scene.add.text(barX - BASE.arrowGap * z, y, '◀', { fontFamily: FONTS.body, fontSize: `${font}px`, color: UI_FOCUS.textIdle, stroke: UI_FOCUS.strokeIdle, strokeThickness: 3 }).setOrigin(0.5);
      const right = scene.add.text(barRight + BASE.arrowGap * z, y, '▶', { fontFamily: FONTS.body, fontSize: `${font}px`, color: UI_FOCUS.textIdle, stroke: UI_FOCUS.strokeIdle, strokeThickness: 3 }).setOrigin(0.5);
      entry.drawBar = (): void => {
        const v = Phaser.Math.Clamp(row.getValue?.() ?? 0, 0, 1);
        bar.clear();
        drawPixelFrame(bar, barX, barY, barW, barH, { fill: UI_FOCUS.btnFillPressed, border: UI_FOCUS.btnBorder, px: block });
        const innerW = barW - block * 4;
        const filled = Math.round((innerW * v) / block) * block;
        if (filled > 0) {
          bar.fillStyle(row.barColor ?? UI_VOLUME.sfxNum, 1);
          bar.fillRect(barX + block * 2, barY + block * 2, filled, barH - block * 4);
        }
        value.setText((row.formatValue ?? ((n: number) => `${Math.round(n * 100)}%`))(v));
      };
      entry.drawBar();
      entry.bar = bar;
      entry.value = value;
      objects.push(bar, value, left, right);
    }
    return entry;
  });

  function render(): void {
    built.forEach((b, i) => {
      const on = i === selected;
      b.label.setColor(on ? UI_FOCUS.textActive : UI_FOCUS.textIdle).setStroke(on ? UI_FOCUS.strokeActive : UI_FOCUS.strokeIdle, Math.round((on ? 5 : 3) * Math.max(1, z * 0.8)));
      b.value?.setColor(on ? UI_FOCUS.textActive : UI_FOCUS.textIdle);
    });
    const b = built[selected];
    if (!b) return;
    const lx = b.label.x - (hasBars ? 0 : b.label.width / 2);
    underline.clear();
    underline.fillStyle(UI_FOCUS.outlineNum, 1);
    underline.fillRect(Math.round(lx), Math.round(b.y + b.label.height / 2 + 1), Math.round(b.label.width), Math.max(3, Math.round(3 * z)));
    const ax = lx - 24 * z;
    arrowTween?.stop();
    arrow.setPosition(ax, b.y);
    arrowTween = scene.tweens.add({ targets: arrow, x: ax + 6 * z, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  function select(i: number): void {
    if (i < 0 || i >= built.length || pressing) return;
    if (i !== selected) SoundManager.getInstance().playMenuHover();
    selected = i;
    render();
  }

  function confirm(): void {
    const row = opts.rows[selected];
    const b = built[selected];
    if (!row?.onConfirm || !b || pressing) return;
    pressing = true;
    SoundManager.getInstance().playMenuClick();
    b.label.setY(b.y + 2).setColor(UI_FOCUS.textIdle);
    underline.setY(2);
    scene.time.delayedCall(BASE.press, () => {
      pressing = false;
      if (!b.label.active) return;
      b.label.setY(b.y);
      underline.setY(0);
      render();
      row.onConfirm?.();
    });
  }

  render();
  // Tween da seta morre com a lista
  arrow.once(Phaser.GameObjects.Events.DESTROY, () => arrowTween?.stop());

  return {
    objects,
    select,
    nav(action: OptionNav): void {
      if (action === 'up') select((selected - 1 + built.length) % built.length);
      else if (action === 'down') select((selected + 1) % built.length);
      else if (action === 'confirm') confirm();
      else {
        const row = opts.rows[selected];
        if (!row?.onAdjust) return;
        row.onAdjust(action === 'left' ? -1 : 1);
        built[selected].drawBar?.();
      }
    },
  };
}
