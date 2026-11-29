import { describe, expect, it } from 'vitest';
import { planDashWings } from '../systems/dashWings';

describe('Asas da esquiva', () => {
  it('de frente ficam atrás da Nixy; de costas, por cima', () => {
    expect(planDashWings('south')).toMatchObject({ open: 'wings-open-front', inFront: false });
    expect(planDashWings('north')).toMatchObject({ open: 'wings-open-back', inFront: true });
    expect(planDashWings('north-west').inFront).toBe(true);
    expect(planDashWings('south-east').inFront).toBe(false);
  });

  it('para os lados jogam para trás do movimento (a arte é para a esquerda; à direita espelha)', () => {
    expect(planDashWings('west')).toMatchObject({ push: 'wings-push-side', flipPush: false });
    expect(planDashWings('east')).toMatchObject({ push: 'wings-push-side', flipPush: true });
    expect(planDashWings('north-east').flipPush).toBe(true);
    expect(planDashWings('south-west').flipPush).toBe(false);
  });

  it('reta para cima ou para baixo só abre (sem a pose de lado)', () => {
    expect(planDashWings('north').push).toBeNull();
    expect(planDashWings('south').push).toBeNull();
  });
});
