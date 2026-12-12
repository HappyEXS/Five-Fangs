import { describe, expect, it } from 'vitest';
import { requireContent } from '../content/load.ts';
import { findUnit, resolveUnitSpec } from '../content/resolve-spec.ts';
import { createBattle, runBattleToEnd, TEAM_SIZE, type UnitSpec } from '../sim/index.ts';
import {
  ARENA_ID,
  arenaBaseline,
  arenaLevel,
  arenaPool,
  arenaReward,
  arenaRivals,
  nextArenaSeed,
} from './arena.ts';
import { levelOrder, newSave } from './progress.ts';
import type { Save } from './save-schema.ts';

const content = requireContent();
const order = levelOrder(content);

/** Zapis z przeszłymi pierwszymi `count` poziomami gry i podanym ziarnem areny. */
function progressed(count: number, arenaSeed = 7): Save {
  const levels: Save['levels'] = {};
  for (const id of order.slice(0, count)) levels[id] = { cleared: true, bestTicks: 400 };
  return { ...newSave(content, '0.0.0', 'pl', arenaSeed), levels };
}

const goldOf = (id: string | undefined): number => content.levels.get(id ?? '')?.gold ?? 0;

/** Czy wrogowie poziomu, postawieni po stronie gracza, pokonują rywali o danej sile. */
function baselineBeats(save: Save, units: readonly string[], strength: number): boolean {
  const baseline = arenaBaseline(content, save);
  if (baseline === null) throw new Error('no baseline');
  const spec = (id: string, level: number): UnitSpec => {
    const unit = findUnit(content, id);
    if (unit === undefined) throw new Error(id);
    return resolveUnitSpec(unit, level, [], content.progression);
  };
  const player: (UnitSpec | null)[] = new Array<UnitSpec | null>(TEAM_SIZE).fill(null);
  for (const enemy of baseline.enemies) player[enemy.slot] = spec(enemy.unit, enemy.level);
  const enemy: (UnitSpec | null)[] = new Array<UnitSpec | null>(TEAM_SIZE).fill(null);
  units.forEach((unit, slot) => {
    enemy[slot] = spec(unit, strength);
  });
  return runBattleToEnd(createBattle({ arena: content.arena, player, enemy })).outcome === 'win';
}

describe('poziom-wzorzec i nagroda areny', () => {
  it('przed pierwszą wygraną wzorcem jest pierwszy poziom gry', () => {
    expect(arenaBaseline(content, progressed(0))?.id).toBe(order[0]);
  });

  it('wzorcem jest ostatni przeszły zwykły poziom; boss nim nie jest', () => {
    expect(arenaBaseline(content, progressed(3))?.id).toBe(order[2]);
    // Sześć poziomów to cały pierwszy świat razem z bossem: wzorcem zostaje piąty.
    expect(arenaBaseline(content, progressed(6))?.id).toBe(order[4]);
    expect(arenaBaseline(content, progressed(order.length))?.id).toBe(order.at(-2));
  });

  it('nagroda to złoto za pierwsze przejście następnego poziomu, po końcu gry ostatniego', () => {
    expect(arenaReward(content, progressed(0))).toBe(goldOf(order[0]));
    expect(arenaReward(content, progressed(7))).toBe(goldOf(order[7]));
    expect(arenaReward(content, progressed(order.length))).toBe(goldOf(order.at(-1)));
  });
});

describe('pula rywali', () => {
  it('to postacie z poziomów światów, do których gracz doszedł, bez Axinów', () => {
    const first = arenaPool(content, progressed(0));
    const world1 = new Set(
      (content.worlds[0]?.levels ?? []).flatMap(
        (id) => content.levels.get(id)?.enemies.map((enemy) => enemy.unit) ?? [],
      ),
    );
    expect(new Set(first)).toEqual(world1);
    // Po bossie pierwszego świata gracz doszedł do drugiego: pula rośnie o jego postacie.
    const second = arenaPool(content, progressed(6));
    expect(second.length).toBeGreaterThan(first.length);
    expect(second).toContain('holo_bot');
    const all = arenaPool(content, progressed(order.length));
    for (const axin of ['axin_1', 'axin_2', 'axin_3']) expect(all).not.toContain(axin);
    // Boss finałowy walczy tylko na ostatnim poziomie (ADR 0029).
    expect(all).not.toContain('dominix');
    expect(all).toContain('kaisarix');
  });
});

describe('losowanie rywali', () => {
  it('to samo ziarno daje tych samych rywali; każde losowanie zużywa ziarno', () => {
    const save = progressed(10, 99);
    expect(arenaRivals(content, save)).toEqual(arenaRivals(content, save));
    expect(nextArenaSeed(99)).not.toBe(99);
    const seeds = [99];
    for (let i = 0; i < 20; i++) seeds.push(nextArenaSeed(seeds.at(-1) ?? 0));
    expect(new Set(seeds).size).toBe(seeds.length);
    // Różne ziarna dają różnych rywali: arena się zmienia.
    const lineups = new Set(
      seeds.map((seed) => arenaRivals(content, { ...save, arenaSeed: seed })?.units.join(',')),
    );
    expect(lineups.size).toBeGreaterThan(10);
  });

  it('rywali jest tylu, ilu wrogów na poziomie-wzorcu, i pochodzą z puli', () => {
    for (const count of [0, 4, 12, 20, 30]) {
      const save = progressed(count);
      const rivals = arenaRivals(content, save);
      expect(rivals?.units).toHaveLength(arenaBaseline(content, save)?.enemies.length ?? -1);
      const pool = arenaPool(content, save);
      for (const unit of rivals?.units ?? []) expect(pool).toContain(unit);
    }
  });

  it('walczący wręcz stoją z przodu, strzelcy za nimi', () => {
    for (let seed = 1; seed < 30; seed++) {
      const units = arenaRivals(content, progressed(20, seed))?.units ?? [];
      const ranged = units.map((id) => (findUnit(content, id)?.base.projectileStep ?? 0) > 0);
      // Po pierwszym strzelcu nie ma już nikogo walczącego wręcz.
      const firstRanged = ranged.indexOf(true);
      if (firstRanged >= 0)
        expect(ranged.slice(firstRanged).every(Boolean), units.join()).toBe(true);
    }
  });

  it('siła to najwyższa, przy której wzorzec jeszcze wygrywa: jeden poziom więcej i przegrywa', () => {
    let checked = 0;
    for (const [count, seed] of [
      [0, 3],
      [5, 11],
      [12, 5],
      [20, 8],
      [30, 2],
    ] as const) {
      const save = progressed(count, seed);
      const rivals = arenaRivals(content, save);
      if (rivals === null || rivals.strength === null) continue;
      expect(baselineBeats(save, rivals.units, rivals.strength), `${count}`).toBe(true);
      if (rivals.strength < 40) {
        expect(baselineBeats(save, rivals.units, rivals.strength + 1), `${count}`).toBe(false);
      }
      checked++;
    }
    expect(checked).toBeGreaterThanOrEqual(4);
  });

  it('siła rośnie z postępem gry', () => {
    const median = (count: number): number => {
      const strengths: number[] = [];
      let seed = 1;
      for (let i = 0; i < 15; i++) {
        strengths.push(arenaRivals(content, progressed(count, seed))?.strength ?? -99);
        seed = nextArenaSeed(seed);
      }
      return strengths.sort((a, b) => a - b)[7] ?? -99;
    };
    expect(median(30)).toBeGreaterThan(median(3));
  });
});

describe('arenaLevel', () => {
  it('to poziom areny w podanym świecie, z nagrodą i bez żetonu run', () => {
    const save = progressed(8, 21);
    const level = arenaLevel(content, save, 'world_3');
    const rivals = arenaRivals(content, save);
    expect(level).toMatchObject({
      id: ARENA_ID,
      world: 'world_3',
      gold: arenaReward(content, save),
      runeToken: false,
    });
    expect(level?.enemies.map((enemy) => enemy.unit)).toEqual(rivals?.units);
    expect(level?.enemies.map((enemy) => enemy.slot)).toEqual(
      (rivals?.units ?? []).map((_, slot) => slot),
    );
    expect(new Set(level?.enemies.map((enemy) => enemy.level))).toEqual(
      new Set([rivals?.strength]),
    );
  });
});
