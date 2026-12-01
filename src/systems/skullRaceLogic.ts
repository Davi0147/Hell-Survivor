import { SKULL_RACE_BALANCE } from '../config/balance';

/** Regras da corrida (as de `SKULL_RACE_BALANCE`; os testes passam outras). */
export type SkullRaceRules = typeof SKULL_RACE_BALANCE;

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** 0 no começo, 1 aos 50 s. */
export function raceProgress(elapsedMs: number, rules: SkullRaceRules): number {
  return Math.min(1, Math.max(0, elapsedMs / rules.durationMs));
}

export function raceMsLeft(elapsedMs: number, rules: SkullRaceRules): number {
  return Math.max(0, rules.durationMs - elapsedMs);
}

export function raceWon(elapsedMs: number, rules: SkullRaceRules): boolean {
  return elapsedMs >= rules.durationMs;
}

/** Velocidade do chão e das pedras (px/s): sobe com o tempo. */
export function raceSpeed(progress: number, rules: SkullRaceRules): number {
  return lerp(rules.speed.first, rules.speed.last, progress);
}

/**
 * Espera até a próxima pedra (ms). `roll` (0 a 1) é o sorteio: varia ±`spawnJitter` em volta
 * do ritmo do momento, nunca abaixo de `minGapMs`.
 */
export function nextRockDelayMs(progress: number, roll: number, rules: SkullRaceRules): number {
  const base = lerp(rules.spawnMs.first, rules.spawnMs.last, progress);
  const jitter = (roll * 2 - 1) * rules.spawnJitter;
  return Math.max(rules.minGapMs, base * (1 + jitter));
}

/** Altura acima do chão (px) e velocidade vertical (px/s, positiva = subindo). */
export interface JumpState {
  height: number;
  vy: number;
}

export function isGrounded(s: JumpState): boolean {
  return s.height <= 0 && s.vy <= 0;
}

/** Só pula com os pés (a caveira) no chão. */
export function startJump(s: JumpState, rules: SkullRaceRules): JumpState {
  return isGrounded(s) ? { height: 0, vy: rules.jumpVelocity } : s;
}

/** Avança o pulo `dtMs`; ao tocar o chão para nele. */
export function jumpStep(s: JumpState, dtMs: number, rules: SkullRaceRules): JumpState {
  if (isGrounded(s)) return { height: 0, vy: 0 };
  const dt = dtMs / 1000;
  const vy = s.vy - rules.gravity * dt;
  const height = s.height + s.vy * dt - (rules.gravity * dt * dt) / 2;
  return height <= 0 ? { height: 0, vy: 0 } : { height, vy };
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function boxesOverlap(a: Box, b: Box): boolean {
  return a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
}

/** Vidas depois de bater (nunca abaixo de 0). */
export function livesAfterHit(lives: number): number {
  return Math.max(0, lives - 1);
}
