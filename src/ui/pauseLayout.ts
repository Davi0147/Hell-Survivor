/**
 * Medidas da pausa sem moldura (padrão único de UI, DESIGN_SYSTEM §0.1): coluna da esquerda com
 * título, números e as seções da partida; coluna da direita com a lista de opções. Sem Phaser,
 * para testar que o pior caso (todos os bônus e talismãs) cabe na tela.
 */
export const PAUSE_LAYOUT = {
  /** Centro e largura da coluna da esquerda, em fração da largura da tela. */
  leftCenter: 0.27,
  leftWidth: 0.38,
  /** Centro da coluna das opções e largura máxima da linha (rótulo, barra e valor). */
  rightCenter: 0.72,
  rightMaxWidth: 0.4,
  titleY: 0.12,
  statsY: 0.26,
  sectionsTop: 0.385,
  optionsY: 0.3,
  hintFromBottom: 28,
  /** Tamanhos-base (1280x720, computador); no celular tudo é multiplicado pelo zoom. */
  iconSize: 30,
  slotW: 58,
  labelH: 18,
  rowH: 44,
  sectionGap: 16,
  maxRowsPerSection: 2,
} as const;

/** Quantos ícones cabem numa linha da coluna. */
export function pauseSlotsPerRow(columnWidth: number, slotWidth: number): number {
  return Math.max(1, Math.floor(columnWidth / slotWidth));
}

/** Linhas de ícones que uma seção usa (vazia mostra só um traço: uma linha). */
export function pauseSectionRows(count: number, perRow: number, maxRows: number = PAUSE_LAYOUT.maxRowsPerSection): number {
  if (count <= 0) return 1;
  return Math.min(maxRows, Math.ceil(count / perRow));
}

/** Altura de uma seção: rótulo, linhas de ícones e o respiro até a próxima. */
export function pauseSectionHeight(count: number, perRow: number, zoom = 1): number {
  const L = PAUSE_LAYOUT;
  return (L.labelH + pauseSectionRows(count, perRow) * L.rowH + L.sectionGap) * zoom;
}
