import Phaser from 'phaser';
import { FONTS, COLORS, MODAL_THEME, UI_FOCUS } from '../config/theme';
import { drawPixelOutline, pixelFillRoundedRect, pixelStrokeRoundedRect } from './pixelFrame';

export interface IGlowButton {
  /** Peças na ordem de desenho (de trás para a frente) para pôr num container. */
  objects: Phaser.GameObjects.GameObject[];
  zone: Phaser.GameObjects.Zone;
  render(hover: boolean): void;
}

export interface IGlowButtonStyle {
  label: string;
  /** Arte da placa; sem ela o botão é desenhado por código. */
  artKey: string;
  bgCol: number;
  borderCol: number;
}

/**
 * Botão do menu de pausa. Texto sempre branco; selecionado cresce um pouco e ganha contorno
 * dourado em pixel (padrão de foco do jogo).
 */
export function createGlowButton(
  scene: Phaser.Scene, x: number, y: number, w: number, h: number, style: IGlowButtonStyle
): IGlowButton {
  const t = MODAL_THEME.pause;
  const hasArt = Boolean(scene.textures?.exists(style.artKey));
  const objects: Phaser.GameObjects.GameObject[] = [];

  // Foco em pixel (contorno em degrau) no lugar da luz borrada: degradê liso destoava da arte
  const glow = hasArt ? scene.add.graphics() : undefined;
  const bg = scene.add.graphics();
  const plate = hasArt ? scene.add.image(x, y, style.artKey).setDisplaySize(w, h) : undefined;
  const txt = scene.add.text(x, y - 1, style.label, {
    fontFamily: FONTS.body,
    fontSize: '13px',
    fontStyle: 'bold',
    color: COLORS.textWhite,
    stroke: t.textStroke,
    strokeThickness: 4
  }).setOrigin(0.5, 0.5);
  if (glow) objects.push(glow);
  objects.push(bg);
  if (plate) objects.push(plate);
  objects.push(txt);

  const render = (hover: boolean): void => {
    bg.clear();
    if (plate) {
      const s = hover ? 1.07 : 1;
      plate.setDisplaySize(w * s, h * s);
      txt.setScale(s);
      glow?.clear();
      if (hover && glow) drawPixelOutline(glow, Math.round(x - (w * s) / 2) - 2, Math.round(y - (h * s) / 2) - 2, Math.round(w * s) + 4, Math.round(h * s) + 4, UI_FOCUS.outline, 1, 4);
      return;
    }
    bg.fillStyle(style.bgCol, 1);
    pixelFillRoundedRect(bg, x - w / 2, y - h / 2, w, h, 8);
    bg.lineStyle(hover ? 3 : 2, hover ? t.btnHoverBorder : style.borderCol, 1);
    pixelStrokeRoundedRect(bg, x - w / 2, y - h / 2, w, h, 8);
  };
  render(false);

  const zone = scene.add.zone(x, y, w, h);
  zone.setInteractive({ useHandCursor: true });
  objects.push(zone);
  return { objects, zone, render };
}
