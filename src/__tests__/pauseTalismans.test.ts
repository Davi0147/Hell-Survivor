import { describe, it, expect } from 'vitest';
import { PAUSE_LAYOUT, pauseSectionHeight, pauseSectionRows, pauseSlotsPerRow } from '../ui/pauseLayout';
import { describeTalismansForPause } from '../ui/pauseTalismans';
import { TALISMAN_CATALOG } from '../systems/TalismanCatalog';

describe('Menu de pausa: bônus, armas e talismãs cabem', () => {
  const L = PAUSE_LAYOUT;

  it('seção vazia ocupa uma linha (o traço); cheia, no máximo duas', () => {
    expect(pauseSectionRows(0, 9)).toBe(1);
    expect(pauseSectionRows(9, 9)).toBe(1);
    expect(pauseSectionRows(10, 9)).toBe(2);
    expect(pauseSectionRows(40, 9)).toBe(2);
  });

  // Computador (1280x720, zoom 1) e iPhone deitado (~1558x720, seções com zoom 1.2)
  for (const [w, z] of [[1280, 1], [1558, 1.2]] as const) {
    it(`com tudo cheio, as seções terminam acima das dicas (${w} px, zoom ${z})`, () => {
      const perRow = pauseSlotsPerRow(w * L.leftWidth, L.slotW * z);
      const bottom = 720 * L.sectionsTop
        + pauseSectionHeight(15, perRow, z)
        + pauseSectionHeight(6, perRow, z)
        + pauseSectionHeight(TALISMAN_CATALOG.length, perRow, z);
      expect(bottom).toBeLessThanOrEqual(720 - L.hintFromBottom - 16);
      // Todos os talismãs aparecem (nenhum fica de fora das duas linhas)
      expect(perRow * L.maxRowsPerSection).toBeGreaterThanOrEqual(TALISMAN_CATALOG.length);
    });
  }
});
describe('Menu de pausa: lista dos talismãs', () => {
  it('mostra só os que o jogador tem, do mais raro para o mais comum', () => {
    const owned = new Set(['pet_bat', 'wpn_hell_pillar', 'act_vortex']);
    const list = describeTalismansForPause(owned);
    expect(list.map((t) => t.name)).toEqual(['PILAR DO INFERNO', 'VÓRTICE DO ABISMO', 'MORCEGO COLETOR']);
    expect(list[0].subtitle).toBe('LENDÁRIA · ARMA ÚNICA');
    expect(list[0].iconKey).toBe('talisman-icon-wpn_hell_pillar');
    expect(list[0].description.length).toBeGreaterThan(10);
  });

  it('sem talismã, lista vazia', () => {
    expect(describeTalismansForPause(new Set())).toEqual([]);
  });
});
