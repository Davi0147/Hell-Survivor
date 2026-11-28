import { describe, expect, it } from 'vitest';
import { CROSSING_BALANCE } from '../config/balance';
import { CROSSING_TEXT } from '../config/dialogues';
import { hangTimeLeft, hangTimedOut, isInZone, mashStep, meterPeriodMs, meterPosition, meterZone, rockOffset } from '../systems/crossingLogic';

const R = CROSSING_BALANCE;

describe('contador da travessia', () => {
  it('mostra pedra atual / total e quantas faltam; no fim só o total', () => {
    expect(CROSSING_TEXT.counter(0, 25)).toBe('0/25   FALTAM 25');
    expect(CROSSING_TEXT.counter(7, 25)).toBe('7/25   FALTAM 18');
    expect(CROSSING_TEXT.counter(25, 25)).toBe('25/25');
  });
});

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

  it('pendurada: cai depois de 2,5 s se não subir', () => {
    expect(R.hangLimitMs).toBe(2500);
    expect(hangTimedOut(2499, 0.9, R)).toBe(false);
    expect(hangTimedOut(2500, 0.9, R)).toBe(true);
    expect(hangTimedOut(3000, 1, R)).toBe(false);
    expect(hangTimeLeft(0, R)).toBe(1);
    expect(hangTimeLeft(1250, R)).toBeCloseTo(0.5);
    expect(hangTimeLeft(9999, R)).toBe(0);
  });

  it('dá para subir a tempo apertando 4 vezes por segundo', () => {
    let grip = 0;
    for (let t = 0; t < R.hangLimitMs && grip < 1; t += 250) grip = mashStep(grip, 1, 250, R);
    expect(grip).toBe(1);
  });

  it('cada pedra fica à direita e mais alta que a anterior', () => {
    for (let i = 0; i < R.jumps; i++) {
      const o = rockOffset(i);
      expect(o.dx).toBeGreaterThan(0);
      expect(o.dy).toBeLessThan(0);
    }
  });
});
