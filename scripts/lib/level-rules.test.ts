// Reguły rozmieszczenia przeciwników, nagród i drzewka run z decyzji autora gry (ADR 0025
// i 0026), sprawdzane na treści gry. Test nie przypina liczb poziomów: pilnuje zasad, które mają przetrwać strojenie.
import { describe, expect, it, vi } from 'vitest';
import { requireContent } from '../../src/content/load.ts';
import { finalLevel, isSoloBoss } from '../../src/game/finale.ts';
import { fightLevel, goldBefore, levelOrder, runBalance } from './balance.ts';
import { finaleSquad, squadForGold, squadLabel } from './reference-plan.ts';
import { runesForTokens, tokensBefore } from './reference-runes.ts';
import { loadReference } from './reference-squads.ts';
import { runePaths, runPaths } from './rune-paths.ts';

// Te testy rozgrywają setki walk. CI liczy pokrycie (pnpm test:coverage), a instrumentacja
// spowalnia symulację kilkukrotnie, więc domyślne 5 s na test nie wystarcza.
vi.setConfig({ testTimeout: 60_000 });

const content = requireContent();
const { reference } = loadReference(content);
if (reference === null) throw new Error('reference squad');
const levels = levelOrder(content);
const worlds = content.worlds.map((world) =>
  world.levels.map((id) => {
    const level = content.levels.get(id);
    if (level === undefined) throw new Error(id);
    return level;
  }),
);
const akronix = content.enemyTribes.get('akronix')?.members.map((member) => member.unit) ?? [];
// Ostatni poziom to pojedynek z bossem finałowym spoza szczepów (ADR 0029): jedyny wyjątek od
// liczby wrogów i ustawienia od frontu. Władca Akronix prowadzi szczep, choć nie ma go w poczcie.
const FINAL = finalLevel(content);
const finalBoss = content.levels.get(FINAL ?? '')?.enemies[0]?.unit ?? '';
const regularLevels = levels.filter((level) => level.id !== FINAL);
const isAkronix = (unit: string): boolean => akronix.includes(unit) || unit === finalBoss;

describe('nagrody', () => {
  const total = goldBefore(content).at(-1) ?? 0;
  const worldGold = worlds.map((world) => world.reduce((sum, level) => sum + level.gold, 0));

  it('cała gra daje ok. 60 000 złota: na dziesięciu w pełni rozwiniętych bohaterów', () => {
    expect(total).toBeGreaterThanOrEqual(57_000);
    expect(total).toBeLessThanOrEqual(63_000);
  });

  it('każdy świat daje więcej niż poprzedni, a w świecie nagrody nie maleją', () => {
    for (let world = 1; world < worldGold.length; world++) {
      expect(worldGold[world], `świat ${world + 1}`).toBeGreaterThan(worldGold[world - 1] ?? 0);
    }
    for (const world of worlds) {
      for (let index = 1; index < world.length; index++) {
        expect(world[index]?.gold, world[index]?.id).toBeGreaterThanOrEqual(
          world[index - 1]?.gold ?? 0,
        );
      }
    }
  });

  it('dopóki skład odniesienia ma co kupować, każda nagroda kupuje mu coś nowego', () => {
    const gold = goldBefore(content);
    for (let index = 1; index < levels.length; index++) {
      const before = squadForGold(content, reference, gold[index - 1] ?? 0);
      if (before.maxed) break;
      const after = squadForGold(content, reference, gold[index] ?? 0);
      expect(after.spent, levels[index]?.id).toBeGreaterThan(before.spent);
    }
  });

  it('skład odniesienia kończy rozwój w piątym świecie; szósty daje złoto na drugi skład', () => {
    const gold = goldBefore(content);
    const maxedAt = gold.findIndex((sum) => squadForGold(content, reference, sum).maxed);
    expect(levels[maxedAt]?.world).toBe('world_5');
    expect(squadLabel(squadForGold(content, reference, gold[30] ?? 0))).toBe('5 × C4');
    expect(worldGold[5]).toBeGreaterThan(20_000);
  });

  it('żeton run czeka na drugim i piątym poziomie każdego świata: dwanaście w całej grze', () => {
    for (const world of worlds) {
      expect(
        world.map((level) => level.runeToken),
        world[0]?.world,
      ).toEqual([false, true, false, false, true, false]);
    }
    expect(levels.filter((level) => level.runeToken)).toHaveLength(12);
  });
});

describe('drzewko run', () => {
  it('ma cztery kierunki po sześć run: żetonów starcza na połowę drzewka', () => {
    expect(content.runeTree.map((branch) => branch.stat)).toEqual([
      'maxHp',
      'attack',
      'knockback',
      'moveSpeed',
    ]);
    for (const branch of content.runeTree) expect(branch.runes, branch.id).toHaveLength(6);
    expect(content.runes.size).toBe(2 * levels.filter((level) => level.runeToken).length);
  });

  it('gracz może przejść do końca dwa kierunki albo każdy do połowy', () => {
    const tokens = levels.filter((level) => level.runeToken).length;
    const depth = content.runeTree[0]?.runes.length ?? 0;
    expect(tokens).toBe(2 * depth);
    expect(tokens).toBe(content.runeTree.length * (depth / 2));
  });

  it('najszybszy bohater z dwiema najmocniejszymi runami szybkości nie mija wroga', () => {
    // Ten sam warunek sprawdza walidator treści (content-sim-checks.ts).
    const speed = content.runeTree.find((branch) => branch.stat === 'moveSpeed');
    const best = [...(speed?.runes ?? [])]
      .sort((a, b) => b.bonus - a.bonus)
      .slice(0, content.progression.runeSlots)
      .reduce((sum, rune) => sum + rune.bonus, 0);
    const fastest = Math.max(...[...content.heroes.values()].map((unit) => unit.base.moveStep));
    const shortest = Math.min(
      ...[...content.heroes.values(), ...content.enemies.values()].map((unit) => unit.base.range),
    );
    expect(fastest + best).toBeLessThanOrEqual(shortest);
  });
});

describe('przeciwnicy', () => {
  it('dwa pierwsze poziomy gry mają po dwóch wrogów, pozostałe od trzech do pięciu', () => {
    expect(levels.slice(0, 2).map((level) => level.enemies.length)).toEqual([2, 2]);
    for (const level of regularLevels.slice(2)) {
      expect(level.enemies.length, level.id).toBeGreaterThanOrEqual(3);
      expect(level.enemies.length, level.id).toBeLessThanOrEqual(5);
    }
  });

  it('od trzeciego świata zwykle stoi pięciu wrogów', () => {
    for (const world of worlds.slice(2)) {
      const full = world.filter((level) => level.enemies.length === 5).length;
      expect(full, world[0]?.world).toBeGreaterThanOrEqual(5);
    }
  });

  it('poziomy siły wrogów jednego poziomu różnią się najwyżej o trzy', () => {
    for (const level of levels) {
      const values = level.enemies.map((enemy) => enemy.level);
      expect(Math.max(...values) - Math.min(...values), level.id).toBeLessThanOrEqual(3);
    }
  });

  it('ostatni poziom to sam boss finałowy spoza szczepów, na środku pozycji wroga', () => {
    expect(FINAL).toBe('w6_l6');
    expect(content.levels.get(FINAL ?? '')?.enemies).toEqual([
      { slot: 2, unit: 'dominix', level: 0 },
    ]);
    expect(isSoloBoss(content, finalBoss)).toBe(true);
    // Nigdzie indziej go nie ma, a pozostałe postacie na poziomach należą do szczepów.
    for (const level of regularLevels) {
      for (const enemy of level.enemies)
        expect(isSoloBoss(content, enemy.unit), level.id).toBe(false);
    }
  });

  it('wrogowie stoją od frontu bez dziur', () => {
    for (const level of regularLevels) {
      expect(
        level.enemies.map((enemy) => enemy.slot),
        level.id,
      ).toEqual(level.enemies.map((_, index) => index));
    }
  });
});

describe('Akronix', () => {
  const firstSeen = (unit: string): number =>
    levels.findIndex((level) => level.enemies.some((enemy) => enemy.unit === unit));

  it('pojawiają się w kolejności swojego pocztu, każdy przed następnym', () => {
    const order = akronix.map(firstSeen);
    expect(order.every((index) => index >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(new Set(order).size).toBe(order.length);
  });

  it('są w każdym świecie: przy bossie i na co najmniej jednym zwykłym poziomie', () => {
    for (const world of worlds) {
      const withAkronix = world.map((level) => level.enemies.some((e) => isAkronix(e.unit)));
      expect(withAkronix[5], world[5]?.id).toBe(true);
      expect(withAkronix.slice(0, 5).filter(Boolean).length, world[0]?.world).toBeGreaterThan(0);
    }
    // Od drugiego świata Akronix urozmaica co najmniej dwa zwykłe poziomy.
    for (const world of worlds.slice(1)) {
      const regular = world
        .slice(0, 5)
        .filter((level) => level.enemies.some((e) => isAkronix(e.unit)));
      expect(regular.length, world[0]?.world).toBeGreaterThanOrEqual(2);
    }
  });

  it('nie są wszędzie: poza Cytadelą większość wrogów świata to jego własny szczep', () => {
    for (const world of worlds.slice(0, 5)) {
      const enemies = world.flatMap((level) => level.enemies);
      const invaders = enemies.filter((enemy) => isAkronix(enemy.unit)).length;
      expect(invaders * 2, world[0]?.world).toBeLessThan(enemies.length);
    }
    // W Cytadeli Akronix ściąga posiłki ze wszystkich szczepów, ale żaden poziom nie jest bez nich.
    for (const level of worlds[5] ?? []) {
      expect(
        level.enemies.some((enemy) => isAkronix(enemy.unit)),
        level.id,
      ).toBe(true);
    }
  });

  it('Axiny kończą światy 3, 4 i 5, a przed Władcą stają wszyscy trzej', () => {
    const units = (world: number, level: number): string[] =>
      (worlds[world]?.[level]?.enemies ?? []).map((enemy) => enemy.unit);
    expect(units(2, 5)).toContain('axin_1');
    expect(units(3, 5)).toContain('axin_2');
    expect(units(4, 5)).toContain('axin_3');
    expect(units(5, 4)).toEqual(expect.arrayContaining(['axin_1', 'axin_2', 'axin_3']));
    expect(units(5, 5)).toEqual(['dominix']);
    // Wcześniej żaden Axin się nie pokazuje.
    expect(firstSeen('axin_1')).toBe(17);
  });
});

describe('trudność', () => {
  const reports = runBalance(content, reference);

  it('każdy poziom jest ustawiony zgodnie z regułą: zwykły bez zapasu, boss wymaga run', () => {
    expect(
      reports
        .filter((report) => report.verdict !== 'zgodny')
        .map((r) => `${r.level}: ${r.verdict}`),
    ).toEqual([]);
  });

  it('zwykły poziom: skład odniesienia wygrywa bez run, a skład sprzed nagrody przegrywa', () => {
    for (const report of reports.filter((entry) => !entry.needsRunes)) {
      expect(report.plain.win, report.level).toBe(true);
      expect(report.previous?.win ?? false, report.level).toBe(false);
      expect(report.enoughFrom, report.level).toBe(report.level);
    }
  });

  it('boss i poziomy Cytadeli: bez run przegrana, z runami z drzewka wygrana', () => {
    const hard = reports.filter((entry) => entry.needsRunes);
    expect(hard.map((report) => report.level)).toEqual([
      'w1_l6',
      'w2_l6',
      'w3_l6',
      'w4_l6',
      'w5_l6',
      'w6_l1',
      'w6_l2',
      'w6_l3',
      'w6_l4',
      'w6_l5',
      'w6_l6',
    ]);
    for (const report of hard.filter((entry) => !entry.final)) {
      expect(report.plain.win, report.level).toBe(false);
      expect(report.runed.win, report.level).toBe(true);
      expect(report.runes, report.level).toBeGreaterThan(0);
    }
    // Przed bossem świata gracz ma oba żetony tego świata.
    expect(hard.slice(0, 6).map((report) => report.runes)).toEqual([2, 4, 6, 8, 10, 10]);
  });

  it('boss finałowy premiuje inny skład niż Cytadela: odniesienia przegrywa nawet z runami, kontrujący wygrywa bez run', () => {
    const final = reports.find((report) => report.final);
    expect(final?.level).toBe(FINAL);
    expect(final?.plain.win).toBe(false);
    expect(final?.runed.win).toBe(false);
    expect(final?.counter?.win).toBe(true);
    // I odwrotnie: skład kontrujący nie przechodzi najtrudniejszego poziomu Cytadeli nawet z
    // runami, które gracz ma przed nim, a skład odniesienia go przechodzi.
    const index = levels.findIndex((level) => level.id === 'w6_l4');
    const citadel = levels[index];
    const counter = finaleSquad(content, reference);
    if (citadel === undefined || counter === null) throw new Error('w6_l4 albo skład kontrujący');
    const runes = runesForTokens(content, [reference.runes], tokensBefore(levels, index));
    expect(fightLevel(content, citadel, counter, runes).win).toBe(false);
    expect(reports[index]?.runed.win).toBe(true);
  });

  it('żaden kierunek drzewka nie jest bezużyteczny: każdy, brany najpierw, wygrywa kilka poziomów wymagających run', () => {
    const paths = runePaths(content, reference);
    const rows = runPaths(content, reference, reports);
    const wins = (index: number): number => rows.filter((row) => row.results[index]?.win).length;
    expect(paths[0]?.id).toBe('reference');
    // Poziomy są strojone do planu odniesienia, więc on wygrywa wszystkie.
    expect(wins(0)).toBe(rows.length);
    content.runeTree.forEach((branch, index) => {
      expect(paths[index + 1]?.id).toBe(branch.id);
      expect(wins(index + 1), branch.id).toBeGreaterThanOrEqual(3);
    });
  });

  it('wygrana nie wisi na limicie czasu', () => {
    for (const report of reports) {
      const result = report.counter ?? (report.needsRunes ? report.runed : report.plain);
      expect(result.ticks, report.level).toBeLessThanOrEqual(70 * 30);
    }
  });
});
