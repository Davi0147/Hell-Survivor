import { describe, expect, it } from 'vitest';
import { GemCarry, effectiveGemType, findGemCluster, gemUltimateCharge, type GemPoint } from '../systems/batCourierRules';
import { GemReserve } from '../systems/GemReserve';

const SEARCH = { fromX: 0, fromY: 0, cellSize: 100, minDistance: 400, maxDistance: 1800, minGems: 5 };

function pile(cx: number, cy: number, n: number, xp = 5, spread = 40): GemPoint[] {
  const out: GemPoint[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    out.push({ x: cx + Math.cos(a) * spread * ((i % 3) / 3), y: cy + Math.sin(a) * spread * ((i % 3) / 3), xp });
  }
  return out;
}

describe('findGemCluster', () => {
  it('escolhe o lugar com mais gemas juntas e devolve o centro dele', () => {
    const pts = [...pile(800, 0, 6), ...pile(0, -1000, 12)];
    const c = findGemCluster(pts, SEARCH);
    expect(c?.count).toBe(12);
    expect(c?.x).toBeCloseTo(0, -1);
    expect(c?.y).toBeCloseTo(-1000, -1);
    expect(c?.xp).toBe(60);
  });

  it('ignora grupo perto da heroína (ela pega sozinha) e longe demais', () => {
    expect(findGemCluster(pile(150, 0, 30), SEARCH)).toBeNull();
    expect(findGemCluster(pile(5000, 0, 30), SEARCH)).toBeNull();
  });

  it('não viaja por grupo pequeno nem por gemas espalhadas', () => {
    expect(findGemCluster(pile(900, 0, 4), SEARCH)).toBeNull();
    const scattered: GemPoint[] = [];
    for (let i = 0; i < 20; i++) scattered.push({ x: 600 + i * 400, y: 0, xp: 5 });
    expect(findGemCluster(scattered, SEARCH)).toBeNull();
  });

  it('empate em quantidade: vale mais XP', () => {
    const pts = [...pile(900, 0, 8, 5), ...pile(-900, 0, 8, 100)];
    expect(findGemCluster(pts, SEARCH)?.x).toBeLessThan(0);
  });

  it('grupo que cai na divisa entre células é contado inteiro', () => {
    // Metade de cada lado da linha x = 1000
    const pts = [...pile(980, 0, 5, 5, 10), ...pile(1020, 0, 5, 5, 10)];
    expect(findGemCluster(pts, SEARCH)?.count).toBe(10);
  });

  it('sem gemas: nada', () => {
    expect(findGemCluster([], SEARCH)).toBeNull();
  });

  it('busca em 3000 gemas é rápida (roda de tempos em tempos no celular)', () => {
    const pts: GemPoint[] = [];
    for (let i = 0; i < 3150; i++) pts.push({ x: (i * 7919) % 4000, y: (i * 104729) % 4000, xp: 5 });
    const t0 = performance.now();
    findGemCluster(pts, { ...SEARCH, minGems: 1 });
    expect(performance.now() - t0).toBeLessThan(50);
  });
});

describe('effectiveGemType e gemUltimateCharge', () => {
  it('gema fundida sobe de cor pelo XP e nunca desce', () => {
    expect(effectiveGemType('green', 5)).toBe('green');
    expect(effectiveGemType('green', 120)).toBe('red');
    expect(effectiveGemType('blue', 600)).toBe('gold');
    expect(effectiveGemType('purple', 20)).toBe('purple');
    expect(effectiveGemType('orange', 100)).toBe('orange');
  });

  it('carga da Suprema igual à coleta normal', () => {
    expect(gemUltimateCharge('green', 5)).toBeCloseTo(0.75);
    expect(gemUltimateCharge('purple', 250)).toBe(25);
    expect(gemUltimateCharge('gold', 500)).toBe(50);
  });
});

describe('GemCarry', () => {
  it('soma tudo uma vez e esvazia na entrega', () => {
    const carry = new GemCarry();
    carry.add('green', 5);
    carry.add('purple', 250);
    carry.add('blue', 20);
    const t = carry.take();
    expect(t).toEqual({ count: 3, xp: 275, ultimateCharge: 0.75 + 25 + 3, bestType: 'purple' });
    expect(carry.count).toBe(0);
    expect(carry.take().xp).toBe(0);
  });

  it('ignora valor vazio ou inválido', () => {
    const carry = new GemCarry();
    carry.add('green', 0);
    carry.add('green', Number.NaN);
    expect(carry.count).toBe(0);
  });
});

describe('GemReserve.takeWithinRadius', () => {
  it('tira só as do círculo e cada gema sai uma vez só', () => {
    const r = new GemReserve(100);
    r.store(1000, 0, 'green', 5);
    r.store(1050, 30, 'blue', 20);
    r.store(2000, 0, 'red', 100);
    const first = r.takeWithinRadius(1000, 0, 100);
    expect(first.map((g) => g.xp).sort()).toEqual([20, 5]);
    expect(r.takeWithinRadius(1000, 0, 100)).toEqual([]);
    expect(r.count).toBe(1);
    expect(r.totalXp).toBe(100);
    expect(r.entries[0].x).toBe(2000);
  });
});
