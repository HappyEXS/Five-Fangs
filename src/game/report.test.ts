import { describe, expect, it } from 'vitest';
import { compileUnit } from '../content/compile.ts';
import { requireContent } from '../content/load.ts';
import { levelSetup } from '../content/resolve-spec.ts';
import { newSave, squadMembers } from './progress.ts';
import { buildReport } from './report.ts';
import { displayStats, formatBattleTime, traitsOf } from './stats.ts';

const content = requireContent();
const save = newSave(content, '0.1.0', 'pl');
const version = { version: '0.1.0', commit: 'abcdef1234567', builtAt: '2026-10-02T10:00:00Z' };

describe('buildReport', () => {
  const base = {
    version,
    userAgent: 'TestBrowser/1.0',
    language: 'pl',
    screen: '1280x720 @1',
    scene: 'result',
    save,
    now: new Date('2026-10-02T12:00:00Z'),
  };

  it('zawiera wersję gry, przeglądarkę i stan zapisu', () => {
    const report = buildReport({ ...base, errors: [], lastBattle: null });
    expect(report).toContain('version: 0.1.0 (abcdef1), built 2026-10-02T10:00:00Z');
    expect(report).toContain('browser: TestBrowser/1.0');
    expect(report).toContain('time: 2026-10-02T12:00:00.000Z');
    expect(report).toContain('squad: [1,2,null,null,null]');
    expect(report).toContain('"line":"swordsman"');
    expect(report).toContain('errors (0):\n  none');
    expect(report).toContain('last battle setup:\n  none');
  });

  it('zawiera ostatnie błędy z kontekstem i początkiem stosu', () => {
    const report = buildReport({
      ...base,
      lastBattle: null,
      errors: [
        {
          at: '2026-10-02T11:59:00.000Z',
          kind: 'load',
          message: 'Error: boom',
          stack: 'Error: boom\n    at a\n    at b',
          context: 'atlas:units',
        },
      ],
    });
    expect(report).toContain('errors (1):');
    expect(report).toContain('[2026-10-02T11:59:00.000Z] load: Error: boom');
    expect(report).toContain('context: atlas:units');
    expect(report).toContain('    at a');
  });

  it('zawiera wejście symulacji ostatniej walki, z którego da się ją odtworzyć', () => {
    const level = content.levels.get('w1_l1');
    if (level === undefined) throw new Error('missing level');
    const setup = levelSetup(content, level, squadMembers(content, save));
    const report = buildReport({ ...base, errors: [], lastBattle: setup });
    const json = report.slice(
      report.indexOf('last battle setup:\n') + 'last battle setup:\n'.length,
    );
    expect(JSON.parse(json)).toEqual(setup);
  });
});

describe('statystyki dla gracza', () => {
  it('przelicza ticki i podjednostki na wartości z danych', () => {
    const archer = content.heroes.get('archer_a');
    if (archer === undefined) throw new Error('missing unit');
    const stats = displayStats(archer.base);
    expect(stats.maxHp).toBe(120);
    expect(stats.attack).toBe(14);
    expect(stats.range).toBe(220);
    expect(stats.knockback).toBe(0);
    // 0,8 ataku na sekundę to odstęp 38 ticków, czyli efektywnie 30/38.
    expect(stats.attackRate).toBeCloseTo(30 / 38, 6);
    expect(stats.damagePerSecond).toBeCloseTo((14 * 30) / 38, 6);
    expect(stats.moveSpeed).toBeCloseTo(50, 0);
  });

  it('odczytuje cechy pasywne ze specyfikacji', () => {
    const sniper = content.heroes.get('archer_b');
    const sword = content.heroes.get('swordsman_a');
    if (sniper === undefined || sword === undefined) throw new Error('missing unit');
    expect(traitsOf(sniper.base)).toEqual([{ key: 'trait.pierce', params: {} }]);
    expect(traitsOf(sword.base)).toEqual([]);
    // Przyzywacz: opis zaczyna się od tego, że nie atakuje, i podaje statystyki przyzywanego.
    const tree = content.heroes.get('mother_tree');
    if (tree === undefined) throw new Error('no mother_tree');
    expect(traitsOf(tree.base)).toEqual([
      { key: 'trait.summon', params: { seconds: 2, hp: 100, attack: 20, limit: 5 } },
    ]);
    expect(traitsOf({ ...sniper.base, pierce: false, targetLast: true })).toEqual([
      { key: 'trait.targetLast', params: {} },
    ]);
    expect(traitsOf({ ...sword.base, healAmount: 20, healInterval: 45, healTeam: true })).toEqual([
      { key: 'trait.heal.team', params: { amount: 20, seconds: 1.5 } },
    ]);
  });

  it('opisuje cios obszarowy, kradzież życia i szał jednostek z treści gry', () => {
    const knight = content.heroes.get('swordsman_b');
    const raider = content.enemies.get('raider');
    const boss = content.enemies.get('chieftain');
    if (knight === undefined || raider === undefined || boss === undefined) {
      throw new Error('missing unit');
    }
    expect(traitsOf(knight.base)).toEqual([{ key: 'trait.splash', params: { radius: 45 } }]);
    expect(traitsOf(raider.base)).toEqual([{ key: 'trait.lifesteal', params: { percent: 35 } }]);
    expect(traitsOf(boss.base)).toEqual([
      { key: 'trait.splash', params: { radius: 40 } },
      { key: 'trait.enrage', params: { hp: 50, bonus: 60 } },
    ]);
  });

  it('opisuje krwawienie, truciznę i szarżę', () => {
    const sword = content.heroes.get('swordsman_a');
    if (sword === undefined) throw new Error('missing unit');
    const attack = {
      id: 'slash',
      swingDuration: 0.4,
      hitFraction: 0.5,
      clip: 'slash',
      stance: 'sword',
    };
    const raw = {
      id: 'x',
      kind: 'melee' as const,
      maxHp: 100,
      attack: 10,
      moveSpeed: 60,
      attackSpeed: 1,
      range: 30,
      knockback: 0,
      attackType: 'slash',
      rig: 'humanoid',
      skin: 'x',
      scale: 1,
    };
    // Rodzaj efektu przechodzi przez kompilację treści do opisu: krwawienie zostaje krwawieniem.
    const bleeding = compileUnit(
      { ...raw, traits: [{ type: 'bleed', damage: 30, interval: 1, duration: 10 }] },
      attack,
    );
    expect(traitsOf(bleeding.base)).toEqual([
      { key: 'trait.bleed', params: { damage: 30, every: 1, seconds: 10 } },
    ]);
    const poisoning = compileUnit(
      { ...raw, traits: [{ type: 'poison', damage: 15, interval: 0.5, duration: 4 }] },
      attack,
    );
    expect(traitsOf(poisoning.base)).toEqual([
      { key: 'trait.poison', params: { damage: 15, every: 0.5, seconds: 4 } },
    ]);
    const burning = compileUnit(
      { ...raw, traits: [{ type: 'burn', damage: 10, interval: 1, duration: 2 }] },
      attack,
    );
    expect(traitsOf(burning.base)).toEqual([
      { key: 'trait.burn', params: { damage: 10, every: 1, seconds: 2 } },
    ]);
    // Równa krotność premii szarży jest opisana krotnością, pozostałe procentem.
    expect(traitsOf({ ...sword.base, chargePercent: 200 })).toEqual([
      { key: 'trait.charge.times', params: { times: 3 } },
    ]);
    expect(traitsOf({ ...sword.base, chargePercent: 50 })).toEqual([
      { key: 'trait.charge', params: { bonus: 50 } },
    ]);
  });

  it('formatuje czas walki', () => {
    expect(formatBattleTime(0)).toBe('0:00');
    expect(formatBattleTime(29)).toBe('0:00');
    expect(formatBattleTime(420)).toBe('0:14');
    expect(formatBattleTime(2700)).toBe('1:30');
  });
});
