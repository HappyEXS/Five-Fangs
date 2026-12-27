// Wartość formy w drużynie (ADR 0024): o ile procent silniejszą trójkę ludzi jej stopnia drużyna
// z tą formą jeszcze pokonuje. Poprzednia miara (życie, które zostało zwycięzcy jednej walki) była
// skokowa: mała zmiana liczby przy progu wygranej przerzucała wynik o ponad 100 punktów. Tu próg
// siły przeciwnika szuka się bisekcją, więc wynik zmienia się płynnie z liczbami formy.
import type { GameContent } from '../../src/content/load.ts';
import { resolveUnitSpec } from '../../src/content/resolve-spec.ts';
import { createBattle, runBattleToEnd } from '../../src/sim/index.ts';

type Squad = readonly string[];

/**
 * Trójki ludzi, po jednej na stopień: front, środek i tył. Mierzona forma zajmuje w trójce jedno
 * miejsce, a przeciwnikiem jest ta sama trójka z siłą zmienianą co 1%.
 */
export const REFERENCE_TRIOS: readonly (readonly [front: string, mid: string, back: string])[] = [
  ['swordsman_a', 'swordsman_a', 'archer_a'],
  ['guard_a', 'swordsman_b', 'archer_b'],
  ['guard_b', 'swordsman_b2', 'archer_b2'],
];

/**
 * `own`: forma stoi na swoim miejscu, walcząca wręcz z przodu (zamiast tarczownika), strzelec
 * i przyzywacz z tyłu (zamiast strzelca). `middle`: forma stoi w środku, za tarczownikiem.
 */
export type TeamPosition = 'own' | 'middle';

/** Zakres szukanej siły przeciwnika w procentach ponad bazową: od 20% do 500% liczb trójki. */
const WEAKEST = -80;
const STRONGEST = 400;

function side(content: GameContent, squad: Squad, percent: number) {
  // Ranga z krokiem 1% zamiast kroku ulepszenia: skaluje życie i atak jak poziom wroga.
  const progression = { ...content.progression, upgradePercent: 1 };
  const slots: (ReturnType<typeof resolveUnitSpec> | null)[] = squad.map((id) => {
    const unit = content.heroes.get(id);
    if (unit === undefined) throw new Error(`Unknown hero: ${id}`);
    return resolveUnitSpec(unit, percent, [], progression);
  });
  while (slots.length < content.arena.playerSlots.length) slots.push(null);
  return slots;
}

/** Procent początkowego życia, który został stronie zaczynającej od `first`. */
function hpLeft(
  slots: readonly (ReturnType<typeof resolveUnitSpec> | null)[],
  finalHp: ArrayLike<number>,
  first: number,
): number {
  let left = 0;
  let total = 0;
  slots.forEach((spec, index) => {
    total += spec?.maxHp ?? 0;
    left += Math.max(0, finalHp[first + index] ?? 0);
  });
  return total === 0 ? 0 : left / total;
}

/**
 * Czy `mine` (bez zmian) pokonuje `theirs` o sile `percent`. Wspólna śmierć to nie wygrana.
 * Drużyny o zbliżonej sile często kończą limitem czasu; gdyby to też była przegrana, próg
 * wyznaczałby zegar, a nie mierzona forma. Przy limicie wygrywa więc strona z większym
 * procentem życia.
 */
function beats(
  content: GameContent,
  mine: Squad,
  theirs: Squad,
  percent: number,
  asPlayer: boolean,
): boolean {
  const ours = side(content, mine, 0);
  const rivals = side(content, theirs, percent);
  const result = runBattleToEnd(
    createBattle({
      arena: content.arena,
      player: asPlayer ? ours : rivals,
      enemy: asPlayer ? rivals : ours,
    }),
  );
  if (result.reason === 'timeout') {
    const enemyFrom = content.arena.playerSlots.length;
    const oursLeft = hpLeft(ours, result.finalHp, asPlayer ? 0 : enemyFrom);
    const rivalsLeft = hpLeft(rivals, result.finalHp, asPlayer ? enemyFrom : 0);
    return oursLeft > rivalsLeft;
  }
  if (result.reason !== 'eliminated') return false;
  return result.outcome === (asPlayer ? 'win' : 'loss');
}

/** Najsilniejszy przeciwnik (w procentach), którego `mine` pokonuje z danej strony pola. */
function threshold(content: GameContent, mine: Squad, theirs: Squad, asPlayer: boolean): number {
  let low = WEAKEST;
  let high = STRONGEST;
  if (!beats(content, mine, theirs, low, asPlayer)) return low;
  if (beats(content, mine, theirs, high, asPlayer)) return high;
  // Siła przeciwnika rośnie, a drużyna przestaje wygrywać raz: wystarczy bisekcja.
  while (high - low > 1) {
    const middle = Math.floor((low + high) / 2);
    if (beats(content, mine, theirs, middle, asPlayer)) low = middle;
    else high = middle;
  }
  return low;
}

/** Średni próg z obu stron pola. */
function strength(content: GameContent, mine: Squad, theirs: Squad): number {
  return (threshold(content, mine, theirs, true) + threshold(content, mine, theirs, false)) / 2;
}

/**
 * Próg trójki przeciw samej sobie. Nie wynosi dokładnie 0 (strona pola i zaokrąglenia skali),
 * więc wartość formy liczy się względem niego: forma ludzi z trójki na swoim miejscu ma 0.
 */
const baselines = new WeakMap<GameContent, Map<number, number>>();

function baseline(content: GameContent, tier: number, trio: Squad): number {
  let cache = baselines.get(content);
  if (cache === undefined) {
    cache = new Map();
    baselines.set(content, cache);
  }
  const cached = cache.get(tier);
  if (cached !== undefined) return cached;
  const value = strength(content, trio, trio);
  cache.set(tier, value);
  return value;
}

/** Trójka z mierzoną formą na wybranym miejscu. */
export function lineupWith(
  content: GameContent,
  unit: string,
  tier: number,
  position: TeamPosition,
): string[] {
  const trio = REFERENCE_TRIOS[tier];
  if (trio === undefined) throw new Error(`No reference trio for tier ${tier}`);
  const [front, mid, back] = trio;
  if (position === 'middle') return [front, unit, back];
  return content.heroes.get(unit)?.kind === 'melee' ? [unit, mid, back] : [front, mid, unit];
}

/**
 * Wartość formy w drużynie w procentach: o ile silniejszą (życie i atak) trójkę ludzi jej stopnia
 * pokonuje drużyna z tą formą, ponad to, co pokonuje sama trójka. +20 znaczy, że drużyna wygrywa
 * jeszcze z ludźmi o 20% mocniejszymi; ujemna wartość, że forma osłabia trójkę.
 */
export function teamValue(
  content: GameContent,
  unit: string,
  tier: number,
  position: TeamPosition = 'own',
): number {
  const trio = REFERENCE_TRIOS[tier];
  if (trio === undefined) return 0;
  const mine = lineupWith(content, unit, tier, position);
  return Math.round(strength(content, mine, trio) - baseline(content, tier, trio));
}
