import Phaser from 'phaser';
import { UI_FOCUS } from '../config/theme';

export interface PixelFrameStyle {
  fill: number;
  fillAlpha?: number;
  border: number;
  borderAlpha?: number;
  /** Faixa clara logo abaixo da borda de cima (relevo de pixel art). */
  highlight?: number;
  /** Faixa escura logo acima da borda de baixo. */
  shade?: number;
  /** Tamanho do "pixel" da moldura em pixels de tela. */
  px?: number;
}

/**
 * Moldura em estilo pixel art: só retângulos cheios, borda grossa e cantos em degrau.
 * Substitui `strokeRoundedRect` (linha fina e curva suave destoam da arte do jogo).
 */
export function drawPixelFrame(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  style: PixelFrameStyle
): void {
  const p = style.px ?? 4;
  const ba = style.borderAlpha ?? 1;

  g.fillStyle(style.fill, style.fillAlpha ?? 1);
  g.fillRect(x + p, y + p, w - 2 * p, h - 2 * p);

  if (style.highlight !== undefined) {
    g.fillStyle(style.highlight, 1);
    g.fillRect(x + 2 * p, y + p, w - 4 * p, p);
  }
  if (style.shade !== undefined) {
    g.fillStyle(style.shade, 1);
    g.fillRect(x + 2 * p, y + h - 2 * p, w - 4 * p, p);
  }

  g.fillStyle(style.border, ba);
  g.fillRect(x + 2 * p, y, w - 4 * p, p);
  g.fillRect(x + 2 * p, y + h - p, w - 4 * p, p);
  g.fillRect(x, y + 2 * p, p, h - 4 * p);
  g.fillRect(x + w - p, y + 2 * p, p, h - 4 * p);
  // Degrau de cada canto
  g.fillRect(x + p, y + p, p, p);
  g.fillRect(x + w - 2 * p, y + p, p, p);
  g.fillRect(x + p, y + h - 2 * p, p, p);
  g.fillRect(x + w - 2 * p, y + h - 2 * p, p, p);
}

export type PixelButtonState = 'idle' | 'active' | 'pressed' | 'disabled';

/**
 * Botão do padrão único de UI (DESIGN_SYSTEM §0.1), centrado em (cx, cy): placa vinho em
 * pixel com borda grossa. Ativo (mouse em cima ou foco do controle) acende a borda em ouro;
 * apertado escurece e afunda; desabilitado fica apagado.
 */
export function drawPixelButton(
  g: Phaser.GameObjects.Graphics, cx: number, cy: number, w: number, h: number, state: PixelButtonState
): void {
  const T = UI_FOCUS;
  const sink = state === 'pressed' ? 2 : 0;
  g.clear();
  drawPixelFrame(g, Math.round(cx - w / 2), Math.round(cy - h / 2 + sink), w, h, {
    fill: state === 'active' ? T.btnFillActive : state === 'pressed' ? T.btnFillPressed : T.btnFill,
    fillAlpha: state === 'disabled' ? 0.55 : 1,
    border: state === 'active' || state === 'pressed' ? T.btnBorderActive : T.btnBorder,
    borderAlpha: state === 'disabled' ? 0.5 : 1,
    highlight: state === 'active' ? T.btnBorder : undefined,
    px: 4,
  });
}

/**
 * Disco em blocos de pixel (troca de `scene.add.circle`, cuja borda lisa destoa da arte),
 * desenhado em volta da origem do Graphics. Usa a cor já escolhida em `g.fillStyle`.
 */
export function fillPixelDisc(g: Phaser.GameObjects.Graphics, radius: number, block = 4): void {
  const r = Math.max(block, radius);
  for (let y = -r; y < r; y += block) {
    const mid = y + block / 2;
    const half = Math.floor(Math.sqrt(Math.max(0, r * r - mid * mid)) / block) * block;
    if (half > 0) g.fillRect(-half, y, half * 2, block);
  }
}

/**
 * Anel em blocos de pixel centrado em (cx, cy) — troca de `strokeCircle` (traço liso).
 * Usa a cor já escolhida em `g.fillStyle`.
 */
export function fillPixelRing(
  g: Phaser.GameObjects.Graphics, cx: number, cy: number, radius: number, thickness: number, block = 3
): void {
  const outer = Math.max(block, radius);
  const inner = Math.max(0, outer - Math.max(block, thickness));
  for (let y = -outer; y < outer; y += block) {
    const mid = y + block / 2;
    const ho = Math.floor(Math.sqrt(Math.max(0, outer * outer - mid * mid)) / block) * block;
    if (ho <= 0) continue;
    const x0 = Math.round(cx), y0 = Math.round(cy + y);
    // Fora do furo (topo e base do anel): linha cheia
    if (Math.abs(mid) >= inner) {
      g.fillRect(x0 - ho, y0, ho * 2, block);
      continue;
    }
    // Furo arredondado para baixo: sempre sobra ao menos um bloco de borda de cada lado
    const hi = Math.min(ho - block, Math.floor(Math.sqrt(inner * inner - mid * mid) / block) * block);
    if (hi <= 0) {
      g.fillRect(x0 - ho, y0, ho * 2, block);
      continue;
    }
    g.fillRect(x0 - ho, y0, ho - hi, block);
    g.fillRect(x0 + hi, y0, ho - hi, block);
  }
}

function circleBlock(r: number): number {
  return r <= 6 ? 1 : r <= 24 ? 2 : 3;
}

/** Troca direta de `g.fillCircle`: disco em blocos, na cor de `g.fillStyle`. */
export function pixelFillCircle(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number): void {
  if (r <= 0) return;
  const b = circleBlock(r);
  for (let y = -r; y < r; y += b) {
    const mid = y + b / 2;
    const half = Math.round(Math.sqrt(Math.max(0, r * r - mid * mid)) / b) * b;
    if (half > 0) g.fillRect(Math.round(cx) - half, Math.round(cy + y), half * 2, b);
  }
}

/** Troca direta de `g.strokeCircle`: anel em blocos, na cor e espessura de `g.lineStyle`. */
export function pixelStrokeCircle(g: Phaser.GameObjects.Graphics, cx: number, cy: number, r: number): void {
  if (r <= 0) return;
  const style = styleOf(g);
  const line = style.line ?? { width: g.defaultStrokeWidth, color: g.defaultStrokeColor, alpha: g.defaultStrokeAlpha };
  const prevFill = style.fill ? { ...style.fill } : undefined;
  const b = circleBlock(r);
  const t = Math.max(b, Math.round(line.width));
  g.fillStyle(line.color, line.alpha);
  fillPixelRing(g, cx, cy, r + t / 2, t, b);
  if (prevFill) g.fillStyle(prevFill.color, prevFill.alpha);
}

type CornerRadius = number | Phaser.Types.GameObjects.Graphics.RoundedRectRadius;

/** Tamanho do degrau do canto para um raio "redondo" antigo: raio pequeno vira degrau de 2 px. */
function stepFor(radius: CornerRadius | undefined, w: number, h: number): number {
  const r = typeof radius === 'number' ? radius : Math.max(radius?.tl ?? 0, radius?.tr ?? 0, radius?.bl ?? 0, radius?.br ?? 0);
  if (r <= 0) return 0;
  const step = r >= 6 ? 3 : 2;
  return Math.max(1, Math.min(step, Math.floor(Math.min(w, h) / 4)));
}

/**
 * Troca direta de `g.fillRoundedRect`: mesmo retângulo, com cantos em degrau de pixel
 * (curva lisa destoa da arte). Usa a cor já escolhida em `g.fillStyle`.
 */
export function pixelFillRoundedRect(
  g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, radius?: CornerRadius
): void {
  if (w <= 0 || h <= 0) return;
  const s = stepFor(radius, w, h);
  if (s === 0) {
    g.fillRect(x, y, w, h);
    return;
  }
  g.fillRect(x + 2 * s, y, w - 4 * s, h);
  g.fillRect(x + s, y + s, s, h - 2 * s);
  g.fillRect(x + w - 2 * s, y + s, s, h - 2 * s);
  g.fillRect(x, y + 2 * s, s, h - 4 * s);
  g.fillRect(x + w - s, y + 2 * s, s, h - 4 * s);
}

/**
 * Troca direta de `g.strokeRoundedRect`: borda de espessura inteira (mínimo 2 px) feita de
 * blocos, com cantos em degrau. Usa a cor e a espessura já escolhidas em `g.lineStyle`.
 */
export function pixelStrokeRoundedRect(
  g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, radius?: CornerRadius
): void {
  if (w <= 0 || h <= 0) return;
  if (radius === 0) {
    g.strokeRect(x, y, w, h);
    return;
  }
  const style = styleOf(g);
  const line = style.line ?? { width: g.defaultStrokeWidth, color: g.defaultStrokeColor, alpha: g.defaultStrokeAlpha };
  const prevFill = style.fill ? { ...style.fill } : undefined;
  const t = Math.max(2, Math.round(line.width));
  const half = t / 2;
  drawPixelOutline(g, Math.round(x - half), Math.round(y - half), Math.round(w + t), Math.round(h + t), line.color, line.alpha, t);
  // A borda é feita de preenchimentos: devolve a cor de preenchimento que o chamador tinha
  if (prevFill) g.fillStyle(prevFill.color, prevFill.alpha);
}

interface RecordedStyle {
  line?: { width: number; color: number; alpha: number };
  fill?: { color: number; alpha: number };
}
const recordedStyles = new WeakMap<Phaser.GameObjects.Graphics, RecordedStyle>();

function styleOf(g: Phaser.GameObjects.Graphics): RecordedStyle {
  let s = recordedStyles.get(g);
  if (!s) {
    s = {};
    recordedStyles.set(g, s);
  }
  return s;
}

/**
 * O Phaser não guarda a cor escolhida em `lineStyle`/`fillStyle` num campo legível (só empilha
 * comandos). As trocas em degrau acima precisam dela: registramos a última de cada Graphics.
 */
function recordGraphicsStyles(): void {
  const proto = Phaser.GameObjects?.Graphics?.prototype as
    | (Phaser.GameObjects.Graphics & { __pixelStylesRecorded?: boolean })
    | undefined;
  if (!proto || proto.__pixelStylesRecorded) return;
  proto.__pixelStylesRecorded = true;
  const lineStyle = proto.lineStyle;
  const fillStyle = proto.fillStyle;
  proto.lineStyle = function (this: Phaser.GameObjects.Graphics, width: number, color: number, alpha = 1) {
    styleOf(this).line = { width, color, alpha };
    return lineStyle.call(this, width, color, alpha);
  };
  proto.fillStyle = function (this: Phaser.GameObjects.Graphics, color: number, alpha = 1) {
    styleOf(this).fill = { color, alpha };
    return fillStyle.call(this, color, alpha);
  };
}
recordGraphicsStyles();

/** Só o contorno em degrau (sem fundo), para brilho de foco por fora de uma moldura. */
export function drawPixelOutline(
  g: Phaser.GameObjects.Graphics,
  x: number,
  y: number,
  w: number,
  h: number,
  color: number,
  alpha: number,
  px = 4
): void {
  const p = px;
  g.fillStyle(color, alpha);
  g.fillRect(x + 2 * p, y, w - 4 * p, p);
  g.fillRect(x + 2 * p, y + h - p, w - 4 * p, p);
  g.fillRect(x, y + 2 * p, p, h - 4 * p);
  g.fillRect(x + w - p, y + 2 * p, p, h - 4 * p);
  g.fillRect(x + p, y + p, p, p);
  g.fillRect(x + w - 2 * p, y + p, p, p);
  g.fillRect(x + p, y + h - 2 * p, p, p);
  g.fillRect(x + w - 2 * p, y + h - 2 * p, p, p);
}
