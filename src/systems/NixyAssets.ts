import type Phaser from 'phaser';
import { DIRECTIONS_8, type Direction8 } from '../config/balance';

/**
 * Sprites da Nixy (2026-11-28): gerados no PixelLab a partir da referência dela, em 128 px.
 * Só 4 direções existem na arte (sul, leste, norte e oeste = leste espelhado); as diagonais usam
 * a vista de lado. Todos os quadros têm o MESMO tamanho (a caixa de colisão não pula de uma
 * pose para outra). Montagem: scripts/pack-nixy.py. Original: art-source/novos/nixy-128/.
 */
export type NixyDir4 = 'south' | 'east' | 'north' | 'west';
export const NIXY_DIRS4: readonly NixyDir4[] = ['south', 'east', 'north', 'west'];

/**
 * Tamanho na tela e colisão. O quadro é 120x126 com a Nixy de ~117 px (chifres aos pés, pés em
 * y≈121); 0.53 deixa ela com ~62 px, quase a altura do sprite antigo (58), com o dobro de detalhe.
 * A caixa de colisão é a mesma de antes no mundo (28x36), em px do quadro (dividida pela escala),
 * centrada e apoiada nos pés.
 */
export const NIXY_SPRITE = {
  scale: 0.53,
  body: { width: 53, height: 68, offsetX: 33, offsetY: 53 },
  /** Prólogo: caixa só dos pés (px do quadro), medida do centro do quadro (63) até os pés (~121). */
  feet: { width: 53, height: 15, belowCenter: 43 },
} as const;

/** Quadros por animação (andar = movimento normal; correr = sprint). */
export const NIXY_FRAMES = { walk: 8, run: 8 } as const;
/** Quadro da corrida usado como pose da esquiva (o mais inclinado para a frente). */
export const NIXY_DASH_RUN_FRAME = 2;

/** Diagonal → a vista de lado mais próxima. */
export function nixyDir4(dir: Direction8): NixyDir4 {
  if (dir === 'south' || dir === 'north') return dir;
  return dir.endsWith('east') ? 'east' : 'west';
}

const BASE = 'assets/sprites/nixy128';

export function preloadNixyAssets(load: Phaser.Loader.LoaderPlugin, cacheBuster: string | number): void {
  for (const d of NIXY_DIRS4) {
    load.image(`nixy-idle-${d}`, `${BASE}/idle/${d}.png?t=${cacheBuster}`);
    for (let i = 0; i < NIXY_FRAMES.walk; i++) {
      load.image(`nixy-walk-${d}-${i}`, `${BASE}/walk/${d}/${i}.png?t=${cacheBuster}`);
    }
    for (let i = 0; i < NIXY_FRAMES.run; i++) {
      load.image(`nixy-runf-${d}-${i}`, `${BASE}/run/${d}/${i}.png?t=${cacheBuster}`);
    }
  }
}

/** Remove texturas e animações (o BootScene recarrega tudo no hot-reload). */
export function unloadNixyAssets(textures: Phaser.Textures.TextureManager, anims: Phaser.Animations.AnimationManager): void {
  for (const dir of DIRECTIONS_8) {
    for (const k of ['idle', 'run', 'sprint', 'hurt', 'dash']) {
      if (anims.exists(`nixy-${k}-${dir}`)) anims.remove(`nixy-${k}-${dir}`);
    }
  }
  for (const d of NIXY_DIRS4) {
    if (textures.exists(`nixy-idle-${d}`)) textures.remove(`nixy-idle-${d}`);
    for (let i = 0; i < NIXY_FRAMES.walk; i++) if (textures.exists(`nixy-walk-${d}-${i}`)) textures.remove(`nixy-walk-${d}-${i}`);
    for (let i = 0; i < NIXY_FRAMES.run; i++) if (textures.exists(`nixy-runf-${d}-${i}`)) textures.remove(`nixy-runf-${d}-${i}`);
  }
}

/**
 * Animações com os mesmos nomes de antes (`nixy-idle-<dir8>`, `nixy-run-<dir8>` = andar,
 * `nixy-sprint-<dir8>` = correr, `nixy-hurt-<dir8>`, e a nova `nixy-dash-<dir8>`), para o resto
 * do jogo não mudar. O dano usa a pose parada (a Nixy já pisca em vermelho ao ser atingida).
 */
export function createNixyAnims(anims: Phaser.Animations.AnimationManager): void {
  for (const dir of DIRECTIONS_8) {
    const d = nixyDir4(dir);
    const walk = Array.from({ length: NIXY_FRAMES.walk }, (_, i) => ({ key: `nixy-walk-${d}-${i}` }));
    const run = Array.from({ length: NIXY_FRAMES.run }, (_, i) => ({ key: `nixy-runf-${d}-${i}` }));
    anims.create({ key: `nixy-run-${dir}`, frames: walk, frameRate: 11, repeat: -1 });
    anims.create({ key: `nixy-sprint-${dir}`, frames: run, frameRate: 14, repeat: -1 });
    anims.create({ key: `nixy-idle-${dir}`, frames: [{ key: `nixy-idle-${d}` }], frameRate: 1, repeat: -1 });
    anims.create({ key: `nixy-hurt-${dir}`, frames: [{ key: `nixy-idle-${d}` }], frameRate: 1, repeat: -1 });
    anims.create({ key: `nixy-dash-${dir}`, frames: [{ key: `nixy-runf-${d}-${NIXY_DASH_RUN_FRAME}` }], frameRate: 1, repeat: -1 });
  }
}
