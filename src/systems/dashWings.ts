/**
 * Regras das asas da esquiva (sem Phaser, testáveis): qual quadro usar, para que lado virar e
 * se a asa fica atrás ou na frente da heroína. Arte em `public/assets/sprites/nixy/Wings/`
 * (recortada da folha 4 do dono; originais em `art-source/novos/asas-nixy/`).
 */
export const DASH_WING_TEXTURES = ['wings-open-front', 'wings-open-back', 'wings-push-side'] as const;
export type DashWingTexture = (typeof DASH_WING_TEXTURES)[number];

export type WingDirection =
  | 'south' | 'south-east' | 'east' | 'north-east'
  | 'north' | 'north-west' | 'west' | 'south-west';

export interface DashWingPlan {
  /** Asas abertas no começo da esquiva. */
  open: DashWingTexture;
  /** Depois de abrir: asas jogadas para trás (só quando a esquiva tem um lado), ou nada. */
  push: DashWingTexture | null;
  /**
   * A arte "jogada para trás" foi desenhada para quem corre para a esquerda (pontas para a
   * direita). Indo para a direita, espelha.
   */
  flipPush: boolean;
  /** De costas para a câmera, as asas nas costas ficam por cima do corpo. */
  inFront: boolean;
}

export function planDashWings(dir: WingDirection): DashWingPlan {
  const facingAway = dir === 'north' || dir === 'north-east' || dir === 'north-west';
  const goesRight = dir === 'east' || dir === 'north-east' || dir === 'south-east';
  const goesLeft = dir === 'west' || dir === 'north-west' || dir === 'south-west';
  return {
    open: facingAway ? 'wings-open-back' : 'wings-open-front',
    push: goesRight || goesLeft ? 'wings-push-side' : null,
    flipPush: goesRight,
    inFront: facingAway,
  };
}
