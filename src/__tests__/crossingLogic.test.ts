import { describe, expect, it } from 'vitest';
import { CROSSING_BALANCE } from '../config/balance';
import { isInZone, mashStep, meterPeriodMs, meterPosition, meterZone, rockOffset } from '../systems/crossingLogic';

const R = CROSSING_BALANCE;

describe('travessia das pedras', () => {
  it('o marcador vai de 0 a 1 e volta', () => {
    expect(meterPosition(0, 1000)).toBe(0);
    expect(meterPosition(250, 1000)).toBeCloseTo(0.5);
    expect(meterPosition(500, 1000)).toBeCloseTo(1);
    expect(meterPosition(750, 1000)).toBeCloseTo(0.5);
    expect(meterPosition(1000, 1000)).toBeCloseTo(0);
  });

  it('fica mais difícil a cada pedra: faixa mais estreita e marcador mais rápido', () => {
    const first = meterZone(R, 0);
    const last = meterZone(R, R.jumps - 1);
    expect(first.to - first.from).toBeCloseTo(R.zoneWidth.first);
    expect(last.to - last.from).toBeCloseTo(R.zoneWidth.last);
    expect(meterPeriodMs(R, 0)).toBe(R.meterPeriodMs.first);
    expect(meterPeriodMs(R, R.jumps - 1)).toBe(R.meterPeriodMs.last);
  });

  it('a faixa sempre cabe na barra', () => {
    for (let i = 0; i < R.jumps; i++) {
      const z = meterZone(R, i);
      expect(z.from).toBeGreaterThanOrEqual(0);
      expect(z.to).toBeLessThanOrEqual(1);
    }
  });

  it('acerto só dentro da faixa', () => {
    const z = { from: 0.4, to: 0.6 };
    expect(isInZone(0.5, z)).toBe(true);
    expect(isInZone(0.39, z)).toBe(false);
    expect(isInZone(0.61, z)).toBe(false);
  });

  it('escalada: apertar enche, parar esvazia, sempre entre 0 e 1', () => {
    expect(mashStep(0, 1, 0, R)).toBeCloseTo(R.mashGainPerPress);
    expect(mashStep(0.5, 0, 1000, R)).toBeCloseTo(0.5 - R.mashDecayPerSec);
    expect(mashStep(0.05, 0, 1000, R)).toBe(0);
    expect(mashStep(0.95, 3, 0, R)).toBe(1);
  });

  it('cada pedra fica à direita e mais alta que a anterior', () => {
    for (let i = 0; i < R.jumps; i++) {
      const o = rockOffset(i);
      expect(o.dx).toBeGreaterThan(0);
      expect(o.dy).toBeLessThan(0);
    }
  });
});
