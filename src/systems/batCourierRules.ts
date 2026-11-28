/**
 * Regras puras do Morcego Coletor (sem Phaser, testáveis): achar o aglomerado de gemas que vale
 * a viagem e somar o que ele carrega até entregar à heroína.
 */

/** Uma gema no chão vista pela busca (sprite ou guardada no depósito fora da tela). */
export interface GemPoint {
  x: number;
  y: number;
  xp: number;
}

export interface GemClusterSearch {
  /** De onde a viagem parte (a heroína). */
  fromX: number;
  fromY: number;
  /** Lado de cada célula da grade; o grupo é a célula + as 8 vizinhas. */
  cellSize: number;
  /** Grupo mais perto que isso a heroína pega sozinha: não vale a viagem. */
  minDistance: number;
  /** Mais longe que isso o morcego não vai (fica tempo demais fora). */
  maxDistance: number;
  /** Menos gemas que isso no grupo: não vale a viagem. */
  minGems: number;
}

export interface GemCluster {
  /** Centro do grupo (média das posições). */
  x: number;
  y: number;
  count: number;
  xp: number;
  distance: number;
}

interface Cell {
  cx: number;
  cy: number;
  n: number;
  xp: number;
  sx: number;
  sy: number;
}

/** Chave numérica da célula (evita criar texto por gema; cabe em mapas de até ~65 mil células por lado). */
function cellKey(cx: number, cy: number): number {
  return (cx + 32768) * 65536 + (cy + 32768);
}

/**
 * Lugar com mais gemas juntas dentro da faixa de distância. Custo linear: cada gema entra numa
 * célula da grade uma vez e cada célula olha só as 8 vizinhas. Empate: mais XP, depois o mais perto.
 */
export function findGemCluster(points: Iterable<GemPoint>, s: GemClusterSearch): GemCluster | null {
  const size = Math.max(1, s.cellSize);
  const cells = new Map<number, Cell>();
  for (const p of points) {
    const cx = Math.floor(p.x / size);
    const cy = Math.floor(p.y / size);
    const key = cellKey(cx, cy);
    let c = cells.get(key);
    if (!c) {
      c = { cx, cy, n: 0, xp: 0, sx: 0, sy: 0 };
      cells.set(key, c);
    }
    c.n++;
    c.xp += p.xp;
    c.sx += p.x;
    c.sy += p.y;
  }

  let best: GemCluster | null = null;
  for (const c of cells.values()) {
    let n = 0;
    let xp = 0;
    let sx = 0;
    let sy = 0;
    for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const v = cells.get(cellKey(c.cx + dx, c.cy + dy));
        if (!v) continue;
        n += v.n;
        xp += v.xp;
        sx += v.sx;
        sy += v.sy;
      }
    }
    if (n < s.minGems) continue;
    const x = sx / n;
    const y = sy / n;
    const distance = Math.hypot(x - s.fromX, y - s.fromY);
    if (distance < s.minDistance || distance > s.maxDistance) continue;
    if (
      !best ||
      n > best.count ||
      (n === best.count && (xp > best.xp || (xp === best.xp && distance < best.distance)))
    ) {
      best = { x, y, count: n, xp, distance };
    }
  }
  return best;
}

/** Ordem das cores, da mais comum para a mais rara (para mostrar a melhor que ele carrega). */
const GEM_RANK: Record<string, number> = { green: 0, blue: 1, red: 2, orange: 2, purple: 3, gold: 4 };

/**
 * Cor que a gema mostra com esse XP. Gema que acumulou XP (fusão) sobe de cor, igual a
 * `SoulGem.addBonusXp`; nunca desce abaixo da cor original.
 */
export function effectiveGemType(type: string, xp: number): string {
  let byXp = 'green';
  if (xp >= 500) byXp = 'gold';
  else if (xp >= 250) byXp = 'purple';
  else if (xp >= 100) byXp = 'red';
  else if (xp >= 20) byXp = 'blue';
  return (GEM_RANK[byXp] ?? 0) > (GEM_RANK[type] ?? 0) ? byXp : type;
}

/** Carga da Suprema ao coletar uma gema (a mesma regra da coleta normal da heroína). */
export function gemUltimateCharge(type: string, xp: number): number {
  if (type === 'purple') return 25;
  if (type === 'gold') return 50;
  return xp * 0.15;
}

export interface GemCarryTotals {
  count: number;
  xp: number;
  ultimateCharge: number;
  /** Cor mais rara da carga (som e ícone da entrega). */
  bestType: string;
}

/** O que o morcego leva nas garras. Cada gema entra uma vez; `take` entrega e esvazia. */
export class GemCarry {
  private totals: GemCarryTotals = GemCarry.empty();

  private static empty(): GemCarryTotals {
    return { count: 0, xp: 0, ultimateCharge: 0, bestType: 'green' };
  }

  public get count(): number {
    return this.totals.count;
  }

  public get xp(): number {
    return this.totals.xp;
  }

  public get bestType(): string {
    return this.totals.bestType;
  }

  /** `type` já deve ser a cor que a gema mostrava (ver `effectiveGemType`). */
  public add(type: string, xp: number): void {
    if (!(xp > 0)) return;
    const t = this.totals;
    t.count++;
    t.xp += xp;
    t.ultimateCharge += gemUltimateCharge(type, xp);
    if ((GEM_RANK[type] ?? 0) > (GEM_RANK[t.bestType] ?? 0)) t.bestType = type;
  }

  public take(): GemCarryTotals {
    const out = this.totals;
    this.totals = GemCarry.empty();
    return out;
  }
}
