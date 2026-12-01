/**
 * Cabeça do Azazel que a Nixy monta (arte do dono, 101 x 60 px nativos; fonte em
 * art-source/novos/capitulo3-corrida/, recortada por scripts/cut-skull-race.py). Usada na corrida
 * entre os Capítulos 2 e 3 e na chegada do Capítulo 3.
 * `seat`: topo do crânio, onde ficam os pés da Nixy. `hit`: crânio e mandíbula, sem as chamas.
 */
export const AZAZEL_SKULL = {
  open: { key: 'race-skull-open', file: 'assets/sprites/skull-race/skull-open.png' },
  closed: { key: 'race-skull-closed', file: 'assets/sprites/skull-race/skull-closed.png' },
  w: 101,
  h: 60,
  seat: { x: 71, y: 12 },
  hit: { x0: 58, y0: 16, x1: 92, y1: 58 },
} as const;

/** Boca abre e fecha neste ritmo; a cada troca a caveira dá um tranco (pedido do dono). */
export const SKULL_CHOMP = { ms: 210, angle: 3.5, wobbleMs: 95 } as const;
