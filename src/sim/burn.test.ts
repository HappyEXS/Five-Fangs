// Podpalenie (ADR 0030): obrażenia w czasie jak krwawienie i trucizna, a dopóki efekt trwa,
// trafiony nie dostaje żadnego leczenia. Wspólne zasady efektów (rytm, odnowienie, tarcza,
// unik, śmierć) sprawdza dot.test.ts; tu tylko to, co dodaje podpalenie.
import { describe, expect, it } from 'vitest';
import { type Battle, createBattle } from './battle.ts';
import { EVENT_AFFLICTED, EVENT_DAMAGED, EVENT_HEALED } from './events.ts';
import { CLOSE_SLOTS, lastEvents, melee, runTicks, setupOf, u } from './fixtures.ts';
import { hashState } from './hash.ts';
import { stepBattle } from './step.ts';
import {
  DOT_BLEED,
  DOT_BURN,
  DOT_KINDS,
  MAX_UNITS,
  OUTCOME_IN_PROGRESS,
  SQUAD_UNITS,
  type UnitSpec,
} from './types.ts';

// Fixture `melee()` w CLOSE_SLOTS: pierwszy cios dochodzi celu w ticku 6, kolejne co 30 ticków.
const dummy = (overrides: Partial<UnitSpec> = {}) =>
  melee({ moveStep: 0, attack: 0, maxHp: 100_000, ...overrides });

/** Podpalenie Thermobota: 10 życia co sekundę przez 2 sekundy. */
const burner = (overrides: Partial<UnitSpec> = {}) =>
  melee({ dotDamage: 10, dotInterval: 30, dotTicks: 2, dotKind: DOT_BURN, ...overrides });

/** Jeden cios na całą walkę: efekt widać wtedy bez kolejnych trafień. */
const ONCE = { attackInterval: 100_000 };

const burnSlot = (unit: number) => DOT_BURN * SQUAD_UNITS + unit;

/** Ticki, w których jednostka `unit` dostała leczenie, w ciągu `ticks` ticków. */
function healTicks(battle: Battle, ticks: number, unit: number): number[] {
  const seen: number[] = [];
  for (let i = 0; i < ticks && battle.state.outcome === OUTCOME_IN_PROGRESS; i++) {
    const { tick } = battle.state;
    stepBattle(battle);
    for (const event of lastEvents(battle)) {
      if (event[0] === EVENT_HEALED && event[1] === unit) seen.push(tick);
    }
  }
  return seen;
}

describe('podpalenie: obrażenia w czasie', () => {
  it('tyka jak pozostałe efekty i zgłasza się jako osobny rodzaj', () => {
    const battle = createBattle(setupOf([burner(ONCE)], [dummy()], CLOSE_SLOTS));
    const afflicted: number[][] = [];
    const ticks: number[] = [];
    for (let i = 0; i < 100; i++) {
      const { tick } = battle.state;
      stepBattle(battle);
      for (const event of lastEvents(battle)) {
        if (event[0] === EVENT_AFFLICTED) afflicted.push([tick, ...event.slice(1)]);
        if (event[0] === EVENT_DAMAGED && event[2] === 10) ticks.push(tick);
      }
    }
    expect(afflicted).toEqual([[6, 5, DOT_BURN, 0]]);
    expect(ticks).toEqual([36, 66]);
    expect(battle.state.dotLeft[burnSlot(5)]).toBe(0);
  });
});

describe('podpalenie: blokada leczenia', () => {
  it('blokuje leczenie własne, dopóki efekt ma tyknięcia; potem leczenie wraca', () => {
    // Leczenie co 5 ticków: w tickach 4, 9, 14... Podpalenie od ticka 6 do ostatniego tyknięcia
    // w ticku 66 włącznie z nim nie, bo tyknięcie w fazie cech zdejmuje efekt przed
    // rozstrzygnięciem; ticki 9–64 przepadają.
    const victim = dummy({ healAmount: 15, healInterval: 5 });
    const battle = createBattle(setupOf([burner({ ...ONCE, attack: 0 })], [victim], CLOSE_SLOTS));
    battle.state.hp[5] = 1000;
    expect(healTicks(battle, 80, 5)).toEqual([4, 69, 74, 79]);
    expect(battle.state.hp[5]).toBe(1000 + 4 * 15 - 2 * 10);
  });

  it('kolejne trafienia przedłużają blokadę', () => {
    // Ciosy co 30 ticków odnawiają efekt, zanim się skończy.
    const victim = dummy({ healAmount: 15, healInterval: 5 });
    const battle = createBattle(setupOf([burner({ attack: 0 })], [victim], CLOSE_SLOTS));
    battle.state.hp[5] = 1000;
    expect(healTicks(battle, 200, 5)).toEqual([4]);
  });

  it('blokuje leczenie od drużyny tylko podpalonemu', () => {
    const healer = dummy({ healAmount: 20, healInterval: 5, healTeam: true });
    const battle = createBattle(setupOf([burner({ attack: 0 })], [dummy(), healer], CLOSE_SLOTS));
    battle.state.hp[5] = 1000;
    battle.state.hp[6] = 1000;
    const healed: number[][] = [];
    for (let i = 0; i < 40; i++) {
      const { tick } = battle.state;
      stepBattle(battle);
      for (const event of lastEvents(battle)) {
        if (event[0] === EVENT_HEALED) healed.push([tick, event[1] ?? 0]);
      }
    }
    expect(healed).toEqual([
      [4, 5],
      [4, 6],
      [9, 6],
      [14, 6],
      [19, 6],
      [24, 6],
      [29, 6],
      [34, 6],
      [39, 6],
    ]);
  });

  it('blokuje kradzież życia dopisaną wcześniej w tym samym ticku', () => {
    // Kradnący ma niższe id, więc w fazie ataków jego leczenie trafia do kolejki, zanim
    // podpalacz go trafi. Blokada liczy się w rozstrzygnięciu, więc kolejność id nie decyduje.
    const thief = (burning: boolean) => {
      const enemy = burning ? burner({ attack: 10 }) : burner({ attack: 10, dotKind: DOT_BLEED });
      const battle = createBattle(
        setupOf([melee({ maxHp: 1000, lifestealPercent: 50 })], [enemy], CLOSE_SLOTS),
      );
      battle.state.hp[0] = 500;
      runTicks(battle, 7);
      return battle.state.hp[0];
    };
    // Cios 40 z kradzieżą 50%: +20 życia, cios podpalacza −10.
    expect(thief(false)).toBe(510);
    expect(thief(true)).toBe(490);
  });

  it('tarcza zmniejsza obrażenia podpalenia, ale nie blokadę', () => {
    const victim = dummy({ shieldPercent: 50, healAmount: 15, healInterval: 5 });
    const battle = createBattle(setupOf([burner({ ...ONCE, attack: 0 })], [victim], CLOSE_SLOTS));
    battle.state.hp[5] = 1000;
    expect(healTicks(battle, 70, 5)).toEqual([4, 69]);
    expect(battle.state.hp[5]).toBe(1000 + 2 * 15 - 2 * 5);
  });

  it('krwawienie nie blokuje leczenia', () => {
    const victim = dummy({ healAmount: 15, healInterval: 5 });
    const bleeder = burner({ ...ONCE, attack: 0, dotKind: DOT_BLEED });
    const battle = createBattle(setupOf([bleeder], [victim], CLOSE_SLOTS));
    battle.state.hp[5] = 1000;
    expect(healTicks(battle, 20, 5)).toEqual([4, 9, 14, 19]);
  });
});

describe('podpalenie: stan walki', () => {
  it('tablice efektów mają trzeci rodzaj tylko w walce z podpaleniem', () => {
    const bleeding = createBattle(setupOf([burner({ dotKind: DOT_BLEED })], [melee()]));
    expect(bleeding.hasBurn).toBe(false);
    expect(bleeding.state.dotKinds).toBe(DOT_BURN);
    expect(bleeding.state.dotLeft.length).toBe(SQUAD_UNITS * DOT_BURN);

    const burning = createBattle(setupOf([burner()], [melee()]));
    expect(burning.hasBurn).toBe(true);
    expect(burning.hasDot).toBe(true);
    expect(burning.state.dotKinds).toBe(DOT_KINDS);
    expect(burning.state.dotLeft.length).toBe(SQUAD_UNITS * DOT_KINDS);

    // Podpalający przyzwany też się liczy: może pojawić się w walce.
    const viaSummon = createBattle(
      setupOf([dummy({ range: u(1000), summon: burner() })], [melee()]),
    );
    expect(viaSummon.hasBurn).toBe(true);
    expect(viaSummon.state.dotLeft.length).toBe(MAX_UNITS * DOT_KINDS);

    const plain = createBattle(setupOf([melee()], [melee()]));
    expect(plain.hasBurn).toBe(false);
    expect(plain.state.dotKinds).toBe(0);
  });

  it('hash stanu obejmuje podpalenie, a dwa przebiegi walki są identyczne', () => {
    const setup = setupOf(
      [burner(), melee({ healAmount: 10, healInterval: 20, healTeam: true })],
      [melee({ lifestealPercent: 40 }), burner({ attackInterval: 20 })],
    );
    const a = createBattle(setup);
    const b = createBattle(setup);
    for (let i = 0; i < 600; i++) {
      stepBattle(a);
      stepBattle(b);
      expect(hashState(a.state)).toBe(hashState(b.state));
    }
    expect(a.eventHash).toBe(b.eventHash);

    const battle = createBattle(setupOf([burner(ONCE)], [dummy()], CLOSE_SLOTS));
    runTicks(battle, 10);
    const before = hashState(battle.state);
    battle.state.dotLeft[burnSlot(5)] = (battle.state.dotLeft[burnSlot(5)] ?? 0) + 1;
    expect(hashState(battle.state)).not.toBe(before);
  });
});
