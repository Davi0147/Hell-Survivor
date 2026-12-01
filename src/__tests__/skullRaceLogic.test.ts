import { describe, expect, it } from 'vitest';
import { SKULL_RACE_BALANCE as B } from '../config/balance';
import { storyChapterEntry } from '../config/dialogues';
import {
  boxesOverlap,
  isGrounded,
  jumpStep,
  livesAfterHit,
  nextRockDelayMs,
  raceMsLeft,
  raceProgress,
  raceSpeed,
  raceWon,
  startJump,
  type JumpState,
} from '../systems/skullRaceLogic';
import { isMinigameCleared, markMinigameCleared, type KeyValueStore } from '../systems/minigameProgress';

/** Pulo inteiro em passos de 16 ms: tempo no ar e altura máxima. */
function simulateJump(): { airMs: number; peak: number } {
  let s: JumpState = startJump({ height: 0, vy: 0 }, B);
  let airMs = 0;
  let peak = 0;
  while (!isGrounded(s) && airMs < 5000) {
    s = jumpStep(s, 16, B);
    airMs += 16;
    peak = Math.max(peak, s.height);
  }
  return { airMs, peak };
}

describe('Corrida na caveira', () => {
  it('dura 50 s com 3 vidas (pedido do dono)', () => {
    expect(B.durationMs).toBe(50000);
    expect(B.lives).toBe(3);
    expect(raceWon(49999, B)).toBe(false);
    expect(raceWon(50000, B)).toBe(true);
    expect(raceMsLeft(20000, B)).toBe(30000);
    expect(raceMsLeft(60000, B)).toBe(0);
  });

  it('quanto mais o tempo passa, mais rápido e mais pedras', () => {
    expect(raceProgress(0, B)).toBe(0);
    expect(raceProgress(25000, B)).toBeCloseTo(0.5);
    expect(raceProgress(90000, B)).toBe(1);
    expect(raceSpeed(1, B)).toBeGreaterThan(raceSpeed(0, B));
    expect(nextRockDelayMs(1, 0.5, B)).toBeLessThan(nextRockDelayMs(0, 0.5, B));
  });

  it('as pedras nunca vêm coladas: sempre dá para cair e pular de novo', () => {
    const { airMs } = simulateJump();
    for (const p of [0, 0.5, 1]) {
      for (const roll of [0, 0.3, 1]) expect(nextRockDelayMs(p, roll, B)).toBeGreaterThanOrEqual(B.minGapMs);
    }
    expect(B.minGapMs).toBeGreaterThan(airMs);
  });

  it('o pulo sobe, desce e para no chão; no ar não pula de novo', () => {
    const { airMs, peak } = simulateJump();
    expect(airMs).toBeGreaterThan(550);
    expect(airMs).toBeLessThan(850);
    expect(peak).toBeGreaterThan(180);
    const air: JumpState = { height: 50, vy: 100 };
    expect(startJump(air, B)).toBe(air);
    expect(jumpStep({ height: 0, vy: 0 }, 16, B)).toEqual({ height: 0, vy: 0 });
  });

  it('colisão por caixas e vidas não ficam negativas', () => {
    expect(boxesOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 5, y: 5, w: 10, h: 10 })).toBe(true);
    expect(boxesOverlap({ x: 0, y: 0, w: 10, h: 10 }, { x: 10, y: 0, w: 10, h: 10 })).toBe(false);
    expect(livesAfterHit(1)).toBe(0);
    expect(livesAfterHit(0)).toBe(0);
  });
});

describe('Por onde começa cada capítulo', () => {
  it('o 2 pela abertura (com a travessia), o 3 pela corrida na caveira, o 4 direto na partida', () => {
    expect(storyChapterEntry(2).scene).toBe('ChapterIntroScene');
    expect(storyChapterEntry(3)).toEqual({ scene: 'SkullRaceScene', data: { chapter: 3 } });
    expect(storyChapterEntry(4)).toEqual({ scene: 'GameScene', data: { mode: 'story', chapter: 4 } });
  });
});

describe('Minifases entre capítulos: obrigatórias uma vez, depois dá para pular', () => {
  function memoryStore(initial: Record<string, string> = {}): KeyValueStore {
    const data = { ...initial };
    return { getItem: (k) => data[k] ?? null, setItem: (k, v) => { data[k] = v; } };
  }

  it('começa trancada e fica lembrada depois de vencer', () => {
    const store = memoryStore();
    expect(isMinigameCleared('skull-race', store)).toBe(false);
    markMinigameCleared('skull-race', store);
    markMinigameCleared('skull-race', store);
    expect(isMinigameCleared('skull-race', store)).toBe(true);
    expect(isMinigameCleared('crossing', store)).toBe(false);
  });

  it('save estragado ou sem armazenamento não quebra o jogo', () => {
    expect(isMinigameCleared('crossing', memoryStore({ hell_survivor_minigames_cleared: '{oops' }))).toBe(false);
    expect(isMinigameCleared('crossing', null)).toBe(false);
    expect(() => markMinigameCleared('crossing', null)).not.toThrow();
  });
});
