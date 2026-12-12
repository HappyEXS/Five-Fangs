import { describe, expect, it } from 'vitest';
import { requireContent } from '../content/load.ts';
import { finaleScore, finalLevel, isGameCompleted, isSoloBoss } from './finale.ts';
import { applyVictory, levelOrder, newSave } from './progress.ts';

const content = requireContent();
const fresh = newSave(content, '0.0.0', 'pl');

describe('koniec gry (ADR 0029)', () => {
  it('ostatnim poziomem jest tron Cytadeli z bossem finałowym spoza szczepów', () => {
    expect(finalLevel(content)).toBe('w6_l6');
    expect(isSoloBoss(content, 'dominix')).toBe(true);
    // Formy bohaterów i członkowie szczepu wrogów nie są bossami spoza szczepów.
    expect(isSoloBoss(content, 'swordsman_a')).toBe(false);
    expect(isSoloBoss(content, 'axin_3')).toBe(false);
    // Bossa nie ma w Bohaterach: żaden szczep wrogów go nie wymienia.
    const tribes = [...content.enemyTribes.values()].flatMap((tribe) => tribe.members);
    expect(tribes.map((member) => member.unit)).not.toContain('dominix');
  });

  it('boss finałowy jest wyraźnie większy od wszystkich innych postaci', () => {
    const boss = content.enemies.get('dominix');
    const all = [
      ...content.heroes.values(),
      ...content.enemies.values(),
      ...content.summons.values(),
    ];
    const others = all.filter((unit) => unit.id !== 'dominix');
    const biggest = Math.max(...others.map((unit) => unit.visual.scale));
    expect(boss?.visual.scale ?? 0).toBeGreaterThanOrEqual(biggest * 1.4);
  });

  it('grę kończy dopiero ostatni poziom; wynik to walki i suma najlepszych czasów', () => {
    let save = { ...fresh, battles: 50 };
    const order = levelOrder(content);
    order.forEach((level, index) => {
      expect(isGameCompleted(content, save), level).toBe(false);
      const next = applyVictory(content, save, level, 300 + index);
      if (next === null) throw new Error(level);
      save = next.save;
    });
    expect(isGameCompleted(content, save)).toBe(true);
    const ticks = order.reduce((sum, _, index) => sum + 300 + index, 0);
    expect(finaleScore(content, save)).toEqual({ battles: 50, bestTicks: ticks });
  });
});
