import { describe, expect, it } from 'vitest';
import { CHAPTER_INTROS, hasChapterIntro } from '../config/dialogues';

describe('aberturas de capítulo', () => {
  it('só os capítulos com roteiro (e nunca o 1) abrem pela abertura própria', () => {
    expect(hasChapterIntro(1)).toBe(false);
    expect(hasChapterIntro(2)).toBe(true);
    expect(hasChapterIntro(99)).toBe(false);
  });

  it('o roteiro começa no preto e só usa imagens que existem, em ordem', () => {
    for (const script of Object.values(CHAPTER_INTROS)) {
      expect(script.lines[0].image).toBe(0);
      let last = 0;
      for (const line of script.lines) {
        expect(line.image).toBeGreaterThanOrEqual(last);
        expect(line.image).toBeLessThanOrEqual(script.imageCount);
        expect(line.text.trim().length).toBeGreaterThan(0);
        last = line.image;
      }
      expect(last).toBe(script.imageCount);
      expect(script.narration.length).toBeGreaterThan(0);
    }
  });
});
