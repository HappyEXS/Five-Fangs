import { describe, expect, it, vi } from 'vitest';
import { rawContent, requireContent } from '../../src/content/load.ts';
import { lineupWith, REFERENCE_TRIOS, teamValue } from './team-value.ts';

// Każda wartość to dwie bisekcje po kilkanaście walk; pod instrumentacją pokrycia trwa to dłużej.
vi.setConfig({ testTimeout: 60_000 });

const content = requireContent();

/** Treść gry z podmienionymi liczbami jednej formy bohatera. */
function withHero(id: string, patch: Record<string, unknown>) {
  const heroes = (rawContent['units/heroes.json'] as Record<string, unknown>[]).map((unit) =>
    unit.id === id ? { ...unit, ...patch } : unit,
  );
  return requireContent({ ...rawContent, 'units/heroes.json': heroes });
}

describe('wartość formy w drużynie', () => {
  it('forma walcząca wręcz staje z przodu, strzelec i przyzywacz z tyłu, w środku za tarczownikiem', () => {
    expect(lineupWith(content, 'ironbeak', 2, 'own')).toEqual([
      'ironbeak',
      'swordsman_b2',
      'archer_b2',
    ]);
    expect(lineupWith(content, 'polaris', 2, 'own')).toEqual([
      'guard_b',
      'swordsman_b2',
      'polaris',
    ]);
    expect(lineupWith(content, 'mother_tree', 2, 'own')).toEqual([
      'guard_b',
      'swordsman_b2',
      'mother_tree',
    ]);
    expect(lineupWith(content, 'polaris', 2, 'middle')).toEqual([
      'guard_b',
      'polaris',
      'archer_b2',
    ]);
  });

  it('forma ludzi z trójki na swoim miejscu ma zero', () => {
    for (const [tier, [front, mid, back]] of REFERENCE_TRIOS.entries()) {
      expect(teamValue(content, back, tier, 'own'), back).toBe(0);
      expect(teamValue(content, mid, tier, 'middle'), mid).toBe(0);
      expect(teamValue(content, front, tier, 'own'), front).toBe(0);
    }
  });

  it('rośnie płynnie z liczbami formy: kilka punktów ataku to kilka procent, nie skok', () => {
    const at = (attack: number) => teamValue(withHero('hunter', { attack }), 'hunter', 2);
    const values = [40, 45, 50, 55, 60].map(at);
    // Silniejszy Łowca nigdy nie obniża wartości, a jeden krok ataku przesuwa ją o mniej niż 15%.
    for (let index = 1; index < values.length; index++) {
      const step = (values[index] ?? 0) - (values[index - 1] ?? 0);
      expect(step, `atak ${40 + 5 * index}`).toBeGreaterThanOrEqual(0);
      expect(step, `atak ${40 + 5 * index}`).toBeLessThan(15);
    }
  });

  it('stopień bez trójki odniesienia ma zero', () => {
    expect(teamValue(content, 'ironbeak', 7)).toBe(0);
  });
});
