// Arena (ADR 0027): dodatkowy poziom do zdobywania złota, ten sam w każdym świecie. Rywale są
// losowani przed każdą walką z ziarna zapisanego w zapisie gry, a ich siłę dobiera symulacja
// według postępu gracza na mapie. Losowanie dzieje się tu, przed walką; sama walka zostaje bez
// losowości (ADR 0002). Czyste funkcje nad treścią i zapisem.
import type { GameContent } from '../content/load.ts';
import type { CompiledLevel, LevelEnemy } from '../content/load-progression.ts';
import { findUnit, resolveUnitSpec } from '../content/resolve-spec.ts';
import { createRng, nextU32, type Rng } from '../core/rng.ts';
import { createBattle, runBattleToEnd, TEAM_SIZE, type UnitSpec } from '../sim/index.ts';
import { isSoloBoss } from './finale.ts';
import { currentLevel, isLevelCleared, levelOrder } from './progress.ts';
import type { Save } from './save-schema.ts';

/** Id areny w scenach walki i wyniku; nie jest poziomem z treści gry. */
export const ARENA_ID = 'arena';

/** Najwyższy poziom siły, jaki arena może dać rywalom. */
const MAX_STRENGTH = 40;
/**
 * Najniższy poziom siły: rywale mogą być słabsi niż postać bazowa (-6 to 40% życia i ataku).
 * Na początku świata pula ma już postacie z dalszych stopni, a wzorcem bywa poziom z samymi
 * formami bazowymi; bez osłabienia większość losowań byłaby od niego mocniejsza.
 */
const MIN_STRENGTH = -6;
/** Ile razy arena losuje skład od nowa, gdy rywale są za mocni nawet bez wzmocnień. */
const MAX_DRAWS = 6;
/** Stopień szczepu wrogów, którego postacie nie trafiają na arenę (Axiny). */
const BOSS_RANK = 'boss';

function isBoss(content: GameContent, levelId: string): boolean {
  const level = content.levels.get(levelId);
  const world = content.worlds.find((entry) => entry.id === level?.world);
  return world !== undefined && world.levels[world.levels.length - 1] === levelId;
}

/**
 * Poziom, do którego arena równa siłę rywali: ostatni przeszły zwykły poziom (nie boss) w kolejności
 * gry, a przed pierwszą wygraną pierwszy poziom gry. Gracz ten poziom już pokonał, więc arena
 * dorównuje temu, co umie.
 */
export function arenaBaseline(content: GameContent, save: Save): CompiledLevel | null {
  const order = levelOrder(content);
  const beaten = order.filter((id) => isLevelCleared(save, id) && !isBoss(content, id));
  const id = beaten[beaten.length - 1] ?? order[0];
  return id === undefined ? null : (content.levels.get(id) ?? null);
}

/** Złoto za wygraną na arenie: tyle, ile daje pierwsze przejście następnego poziomu. */
export function arenaReward(content: GameContent, save: Save): number {
  const next = currentLevel(content, save);
  return next === null ? 0 : (content.levels.get(next)?.gold ?? 0);
}

/**
 * Postacie, z których arena losuje rywali: wszystkie, które stoją na poziomach światów, do
 * których gracz doszedł (świat pierwszego nieprzeszłego poziomu i wcześniejsze), bez bossów
 * szczepu wrogów i bez bossa finałowego. Kolejność stała: pierwsze pojawienie się na mapie.
 */
export function arenaPool(content: GameContent, save: Save): string[] {
  const next = currentLevel(content, save);
  const reachedWorld = content.worlds.findIndex(
    (world) => next !== null && world.levels.includes(next),
  );
  const bosses = new Set<string>();
  for (const tribe of content.enemyTribes.values()) {
    for (const member of tribe.members) if (member.rank === BOSS_RANK) bosses.add(member.unit);
  }
  const pool: string[] = [];
  content.worlds.slice(0, Math.max(0, reachedWorld) + 1).forEach((world) => {
    for (const id of world.levels) {
      for (const enemy of content.levels.get(id)?.enemies ?? []) {
        if (bosses.has(enemy.unit) || pool.includes(enemy.unit)) continue;
        // Boss finałowy walczy tylko na swoim poziomie (ADR 0029).
        if (!isSoloBoss(content, enemy.unit)) pool.push(enemy.unit);
      }
    }
  });
  return pool;
}

/** Ziarno następnej walki na arenie; każda walka zużywa jedno. */
export function nextArenaSeed(seed: number): number {
  return nextU32(createRng(seed ^ 0x5bd1e995));
}

function spec(content: GameContent, unitId: string, strength: number): UnitSpec {
  const unit = findUnit(content, unitId);
  if (unit === undefined) throw new Error(`Unknown arena unit "${unitId}"`);
  return resolveUnitSpec(unit, strength, [], content.progression);
}

/** Walczący wręcz z przodu, strzelcy za nimi od najkrótszego zasięgu, stojący na końcu. */
function formation(content: GameContent, units: readonly string[]): string[] {
  const order = (id: string): number => {
    const base = findUnit(content, id)?.base;
    if (base === undefined) return Number.MAX_SAFE_INTEGER;
    if (base.moveStep === 0) return 2_000_000_000 + base.range;
    return base.projectileStep === 0 ? base.range : 1_000_000_000 + base.range;
  };
  return [...units].sort((a, b) => order(a) - order(b));
}

/** Czy wrogowie poziomu-wzorca, postawieni po stronie gracza, pokonują rywali o danej sile. */
function baselineWins(
  content: GameContent,
  baseline: CompiledLevel,
  rivals: readonly string[],
  strength: number,
): boolean {
  const player: (UnitSpec | null)[] = new Array<UnitSpec | null>(TEAM_SIZE).fill(null);
  for (const enemy of baseline.enemies) player[enemy.slot] = spec(content, enemy.unit, enemy.level);
  const enemy: (UnitSpec | null)[] = new Array<UnitSpec | null>(TEAM_SIZE).fill(null);
  rivals.forEach((unit, slot) => {
    enemy[slot] = spec(content, unit, strength);
  });
  return runBattleToEnd(createBattle({ arena: content.arena, player, enemy })).outcome === 'win';
}

/**
 * Najwyższa siła, przy której wzorzec jeszcze wygrywa, albo null, gdy przegrywa już przy
 * najniższej.
 * Walka nie jest ściśle monotoniczna, więc wyszukiwanie połówkowe daje przybliżenie; wystarcza,
 * bo arena ma tylko dorównać wzorcowi, a nie trafić w niego co do punktu.
 */
function matchStrength(
  content: GameContent,
  baseline: CompiledLevel,
  rivals: readonly string[],
): number | null {
  if (!baselineWins(content, baseline, rivals, MIN_STRENGTH)) return null;
  let low = MIN_STRENGTH;
  let high = MAX_STRENGTH;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (baselineWins(content, baseline, rivals, middle)) low = middle;
    else high = middle - 1;
  }
  return low;
}

function draw(rng: Rng, pool: readonly string[], count: number): string[] {
  return Array.from({ length: count }, () => pool[nextU32(rng) % pool.length] ?? '');
}

export interface ArenaRivals {
  /** Id jednostek rywali od frontu. */
  readonly units: readonly string[];
  /**
   * Poziom siły wszystkich rywali (ujemny osłabia ich poniżej postaci bazowej). Null, gdy nawet
   * najsłabsi są mocniejsi od wzorca.
   */
  readonly strength: number | null;
}

/**
 * Rywale następnej walki na arenie: losowani z ziarna `save.arenaSeed`, z siłą dobraną do
 * poziomu-wzorca. Ta sama treść i ten sam zapis dają zawsze tych samych rywali. Null, gdy gra
 * nie ma poziomów.
 */
export function arenaRivals(content: GameContent, save: Save): ArenaRivals | null {
  const baseline = arenaBaseline(content, save);
  const pool = arenaPool(content, save);
  if (baseline === null || pool.length === 0) return null;
  const count = Math.min(TEAM_SIZE, baseline.enemies.length);
  const rng = createRng(save.arenaSeed);
  let units: string[] = [];
  let strength: number | null = null;
  // Rywale za mocni nawet przy najniższej sile losowani są od nowa; gdy żadne losowanie się nie
  // uda, zostaje ostatnie, najsłabsze, jakie arena umie dać.
  for (let attempt = 0; attempt < MAX_DRAWS && strength === null; attempt++) {
    units = formation(content, draw(rng, pool, count));
    strength = matchStrength(content, baseline, units);
  }
  return { units, strength };
}

/**
 * Walka na arenie dla bieżącego zapisu jako poziom: rywale z `arenaRivals`, nagroda
 * z `arenaReward`. `world` to świat, którego tło pokazuje walka (ten, który gracz oglądał na
 * mapie). Null, gdy gra nie ma poziomów.
 */
export function arenaLevel(content: GameContent, save: Save, world: string): CompiledLevel | null {
  const rivals = arenaRivals(content, save);
  if (rivals === null) return null;
  const enemies: LevelEnemy[] = rivals.units.map((unit, slot) => ({
    slot,
    unit,
    level: rivals.strength ?? MIN_STRENGTH,
  }));
  return {
    id: ARENA_ID,
    world,
    index: -1,
    enemies,
    gold: arenaReward(content, save),
    runeToken: false,
  };
}
