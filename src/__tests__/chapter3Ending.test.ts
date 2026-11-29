import { describe, expect, it } from 'vitest';
import { CHAPTER3_ENDING, CHAPTER3_ENDING_IMAGES } from '../config/dialogues';
import { DASH_UNLOCK_CHAPTER, isDashAllowed, isDashUnlockedBy } from '../systems/MetaProgressManager';

describe('Esquiva liberada pelo Capítulo 3', () => {
  it('fica trancada até vencer o Capítulo 3', () => {
    expect(isDashUnlockedBy({})).toBe(false);
    expect(isDashUnlockedBy({ 1: { completed: true, bestTimeSec: 300 }, 2: { completed: true, bestTimeSec: 400 } })).toBe(false);
    expect(isDashUnlockedBy({ 3: { completed: false, bestTimeSec: 0 } })).toBe(false);
    expect(isDashUnlockedBy({ [DASH_UNLOCK_CHAPTER]: { completed: true, bestTimeSec: 500 } })).toBe(true);
  });

  it('vale na história e no infinito depois de liberada; o Modo de Teste sempre tem', () => {
    expect(isDashAllowed('story', false)).toBe(false);
    expect(isDashAllowed('endless', false)).toBe(false);
    expect(isDashAllowed('sandbox', false)).toBe(true);
    expect(isDashAllowed('story', true)).toBe(true);
    expect(isDashAllowed('endless', true)).toBe(true);
  });
});

describe('Roteiro do fim do Capítulo 3', () => {
  const imagesOf = (): number[] =>
    CHAPTER3_ENDING.flatMap((b) => (b.kind === 'slideshow' || b.kind === 'animation' ? b.images : [b.image]));

  it('usa todas as imagens, de 1 a 19, sem voltar para trás', () => {
    const used = imagesOf();
    expect(new Set(used)).toEqual(new Set(Array.from({ length: CHAPTER3_ENDING_IMAGES }, (_, i) => i + 1)));
    // As fotos são soltas da memória depois que passam: nunca pode voltar para uma anterior
    for (let i = 1; i < used.length; i++) expect(used[i]).toBeGreaterThanOrEqual(used[i - 1]);
  });

  it('a fala cortada da Shylph segue sozinha para o impacto, e o núcleo vem antes da animação final', () => {
    const cutIdx = CHAPTER3_ENDING.findIndex((b) => b.kind === 'line' && b.text === 'Par--');
    expect(cutIdx).toBeGreaterThan(-1);
    const cut = CHAPTER3_ENDING[cutIdx];
    expect(cut.kind === 'line' && cut.autoAdvanceMs !== undefined).toBe(true);
    expect(CHAPTER3_ENDING[cutIdx + 1].kind).toBe('impact');
    const kinds = CHAPTER3_ENDING.map((b) => b.kind);
    expect(kinds.indexOf('item')).toBeLessThan(kinds.indexOf('animation'));
    expect(kinds[kinds.length - 1]).toBe('animation');
  });
});
