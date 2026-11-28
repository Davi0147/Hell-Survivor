import { CROSSING_BALANCE } from '../config/balance';

/** Regras da travessia (as de `CROSSING_BALANCE`; os testes passam outras). */
export type CrossingRules = typeof CROSSING_BALANCE;

export interface MeterZone {
  from: number;
  to: number;
}

/** 0 na primeira pedra, 1 na última (para apertar a dificuldade aos poucos). */
export function crossingProgress(jumpIndex: number, jumps: number): number {
  if (jumps <= 1) return 0;
  return Math.min(1, Math.max(0, jumpIndex / (jumps - 1)));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function meterPeriodMs(rules: CrossingRules, jumpIndex: number): number {
  return lerp(rules.meterPeriodMs.first, rules.meterPeriodMs.last, crossingProgress(jumpIndex, rules.jumps));
}

/**
 * Faixa certa do pulo `jumpIndex`. Estreita a cada pedra e muda de lugar (fixo por pedra, sem
 * sorteio: toda partida é igual), sempre inteira dentro da barra.
 */
export function meterZone(rules: CrossingRules, jumpIndex: number): MeterZone {
  const width = lerp(rules.zoneWidth.first, rules.zoneWidth.last, crossingProgress(jumpIndex, rules.jumps));
  const center = 0.5 + 0.28 * Math.sin(jumpIndex * 2.3 + 0.6);
  const from = Math.min(1 - width, Math.max(0, center - width / 2));
  return { from, to: from + width };
}

/** Posição do marcador (0 a 1) depois de `elapsedMs`: vai e volta, começando na esquerda. */
export function meterPosition(elapsedMs: number, periodMs: number): number {
  const phase = ((elapsedMs % periodMs) + periodMs) % periodMs / periodMs;
  return phase < 0.5 ? phase * 2 : 2 - phase * 2;
}

export function isInZone(position: number, zone: MeterZone): boolean {
  return position >= zone.from && position <= zone.to;
}

/** Barra de escalada (0 a 1): cada aperto enche, o tempo esvazia. */
export function mashStep(progress: number, presses: number, dtMs: number, rules: CrossingRules): number {
  const next = progress + presses * rules.mashGainPerPress - (rules.mashDecayPerSec * dtMs) / 1000;
  return Math.min(1, Math.max(0, next));
}

/** Pendurada há tempo demais sem subir: ela cai. */
export function hangTimedOut(hangMs: number, grip: number, rules: CrossingRules): boolean {
  return grip < 1 && hangMs >= rules.hangLimitMs;
}

/** Fração do tempo pendurada que ainda resta (1 = acabou de se segurar, 0 = cai). */
export function hangTimeLeft(hangMs: number, rules: CrossingRules): number {
  return Math.min(1, Math.max(0, 1 - hangMs / rules.hangLimitMs));
}

/**
 * Onde fica cada pedra em relação à anterior (px de mundo, antes da escala do sprite): sempre
 * à direita e mais alta, com variação fixa para não parecer escada.
 */
export function rockOffset(index: number): { dx: number; dy: number } {
  return {
    dx: 360 + Math.round(40 * Math.sin(index * 1.7)),
    dy: -(80 + Math.round(30 * Math.cos(index * 2.1))),
  };
}
