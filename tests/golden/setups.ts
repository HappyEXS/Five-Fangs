// Ustalone walki dla testów golden. Każda zmiana tych definicji albo zachowania symulacji
// zmienia hashe w __snapshots__; aktualizacja (`pnpm test:golden -u`) musi być świadoma
// i opisana w commicie (CLAUDE.md).
//
// Setupy celowo nie korzystają z danych treści gry: zmiana balansu nie może ruszać goldenów.
import { CLOSE_SLOTS, melee, ranged, setupOf, u } from '../../src/sim/fixtures.ts';
import { type BattleSetup, DOT_BLEED, DOT_BURN, DOT_POISON } from '../../src/sim/types.ts';

const brute = () =>
  melee({ maxHp: 800, attack: 35, moveStep: 384, attackInterval: 43, knockback: u(25) });
const swordsman = () => melee({ knockback: u(15) });
const archer = () => ranged();

export const GOLDEN_SETUPS: Readonly<Record<string, BattleSetup>> = {
  // Podstawowy pojedynek wręcz z dojściem do przeciwnika.
  'duel-melee': setupOf([melee()], [melee({ maxHp: 450 })]),

  // Strzelec przeciw nadchodzącemu wojownikowi: pociski, potem walka w zwarciu.
  'archer-vs-melee': setupOf([archer()], [melee({ maxHp: 300 })]),

  // Obie strony giną w tym samym ticku.
  'mutual-kill': setupOf([melee({ maxHp: 80 })], [melee({ maxHp: 80 })], CLOSE_SLOTS),

  // Nikt nikogo nie dosięga: limit czasu.
  stalemate: setupOf([melee({ moveStep: 0 })], [melee({ moveStep: 0 })], {
    timeLimitTicks: 300,
  }),

  // Odrzut po obu stronach, w tym z pocisków.
  'knockback-brawl': setupOf(
    [swordsman(), swordsman(), ranged({ knockback: u(8) })],
    [brute(), brute(), archer()],
  ),

  // Pełne składy mieszane.
  'full-5v5': setupOf(
    [swordsman(), swordsman(), archer(), archer(), archer()],
    [brute(), brute(), brute(), archer(), archer()],
  ),

  // Wielu strzelców w jeden cel: kolejność pocisków i jednoczesne trafienia.
  'archers-focus': setupOf(
    [archer(), archer(), archer(), archer(), archer()],
    [brute(), melee({ maxHp: 200, moveStep: u(4) })],
  ),

  // Nierówne prędkości: sojusznicy mijają się w drodze do celu.
  'uneven-speeds': setupOf(
    [melee({ moveStep: 128 }), melee({ moveStep: u(6) }), melee({ moveStep: u(3) })],
    [brute(), archer(), melee({ moveStep: u(5), attackInterval: 20 })],
  ),

  // Leczenie okresowe po obu stronach: drużynowe u gracza, własne u przeciwnika.
  healers: setupOf(
    [swordsman(), ranged({ healAmount: 12, healInterval: 45, healTeam: true }), archer()],
    [brute(), melee({ healAmount: 20, healInterval: 60 }), archer()],
  ),

  // Szał po obu stronach: wręcz u gracza, z pocisków u przeciwnika.
  enrage: setupOf(
    [melee({ enrageHpPercent: 60, enrageAttackPercent: 50, knockback: u(15) }), archer()],
    [brute(), ranged({ enrageHpPercent: 80, enrageAttackPercent: 100 })],
  ),

  // Kradzież życia: wręcz u przeciwnika, z pocisków przebijających u gracza.
  lifesteal: setupOf(
    [swordsman(), ranged({ pierce: true, lifestealPercent: 50 })],
    [melee({ lifestealPercent: 40, knockback: u(15) }), brute(), archer()],
  ),

  // Cios obszarowy po obu stronach, z odrzutem, szałem i kradzieżą życia.
  splash: setupOf(
    [
      melee({ splashRadius: u(45), knockback: u(15) }),
      melee({ splashRadius: u(30), lifestealPercent: 25 }),
      archer(),
    ],
    [
      brute(),
      melee({ splashRadius: u(60), enrageHpPercent: 50, enrageAttackPercent: 60 }),
      melee({ maxHp: 300 }),
      archer(),
    ],
  ),

  // Pociski przebijające z odrzutem przeciw szeregowi wrogów.
  'pierce-line': setupOf(
    [swordsman(), ranged({ pierce: true, knockback: u(6) }), ranged({ pierce: true })],
    [brute(), brute(), melee(), ranged({ pierce: true })],
  ),

  // Stały rytm: podwójne obrażenia, unik i tarcza po obu stronach, wręcz i z pocisków.
  rhythm: setupOf(
    [
      melee({ doubleDamagePercent: 50, knockback: u(15) }),
      melee({ dodgePercent: 70, attackInterval: 20 }),
      ranged({ doubleDamagePercent: 20, pierce: true }),
    ],
    [
      brute(),
      melee({ shieldPercent: 50, doubleDamagePercent: 30, lifestealPercent: 25 }),
      ranged({ dodgePercent: 40, shieldPercent: 10 }),
    ],
  ),

  // Przyzywacze po obu stronach (ADR 0020): u gracza stoi w miejscu i przyzywa wojowników,
  // u przeciwnika idzie z drużyną i przyzywa strzelców; do tego pocisk przebijający, cios
  // obszarowy i leczenie drużyny, które obejmują przyzwanych.
  summon: setupOf(
    [
      swordsman(),
      ranged({ pierce: true, healAmount: 8, healInterval: 40, healTeam: true }),
      melee({
        maxHp: 2000,
        attack: 0,
        moveStep: 0,
        range: u(1000),
        attackInterval: 15,
        knockback: u(40),
        summon: melee({ maxHp: 100, attack: 20, moveStep: 256 }),
      }),
    ],
    [
      brute(),
      melee({ splashRadius: u(40), attackInterval: 40 }),
      melee({
        maxHp: 900,
        attack: 0,
        range: u(300),
        attackInterval: 45,
        summon: ranged({ maxHp: 60, attack: 15, range: u(260) }),
      }),
    ],
  ),

  // Celowanie w koniec szyku po obu stronach: pociski mijają front, strzelcy stoją w miejscu.
  'target-last': setupOf(
    [swordsman(), archer(), ranged({ targetLast: true, range: u(1000), attack: 60 })],
    [
      brute(),
      melee({ maxHp: 300 }),
      archer(),
      ranged({ targetLast: true, range: u(1000), knockback: u(20) }),
    ],
  ),

  // Obrażenia w czasie i szarża (ADR 0021): krwawienie i trucizna po obu stronach, z ciosów,
  // z pocisków przebijających i od przyzwanych; tarcza, która zmniejsza efekty; szarża wręcz
  // i z pocisku.
  afflictions: setupOf(
    [
      melee({ chargePercent: 200, knockback: u(60), moveStep: u(6) }),
      melee({
        attackInterval: 20,
        dotDamage: 12,
        dotInterval: 30,
        dotTicks: 6,
        dotKind: DOT_BLEED,
      }),
      ranged({ pierce: true, dotDamage: 6, dotInterval: 15, dotTicks: 8, dotKind: DOT_POISON }),
    ],
    [
      brute(),
      melee({
        shieldPercent: 40,
        dotDamage: 20,
        dotInterval: 30,
        dotTicks: 10,
        dotKind: DOT_BLEED,
      }),
      ranged({
        chargePercent: 100,
        dotDamage: 9,
        dotInterval: 20,
        dotTicks: 5,
        dotKind: DOT_POISON,
      }),
      melee({
        maxHp: 900,
        attack: 0,
        range: u(300),
        attackInterval: 45,
        summon: melee({
          maxHp: 80,
          attack: 10,
          dotDamage: 5,
          dotInterval: 10,
          dotTicks: 9,
          dotKind: DOT_BLEED,
        }),
      }),
    ],
  ),
  // Podpalenie (ADR 0030): przebijający pocisk podpala całą linię, podpaleni nie dostają
  // leczenia drużyny, własnego ani z kradzieży życia; krwawienie obok podpalenia; leczeni
  // przyzwani.
  burning: setupOf(
    [
      melee({ maxHp: 900, lifestealPercent: 60 }),
      ranged({ pierce: true, dotDamage: 8, dotInterval: 30, dotTicks: 2, dotKind: DOT_BURN }),
      melee({
        attackInterval: 25,
        dotDamage: 10,
        dotInterval: 30,
        dotTicks: 4,
        dotKind: DOT_BLEED,
      }),
    ],
    [
      melee({ maxHp: 1000, healAmount: 25, healInterval: 30 }),
      melee({ lifestealPercent: 50, shieldPercent: 30 }),
      ranged({ healAmount: 15, healInterval: 45, healTeam: true }),
      melee({
        maxHp: 900,
        attack: 0,
        range: u(300),
        attackInterval: 60,
        summon: melee({ maxHp: 120, attack: 15, healAmount: 10, healInterval: 30 }),
      }),
    ],
  ),
};
