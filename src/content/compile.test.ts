import { describe, expect, it } from 'vitest';
import { attackIntervalOf, compileArena, compileUnit, hitTickOf, swingTicksOf } from './compile.ts';
import type { RawAttackType, RawUnit } from './schema.ts';

const slash: RawAttackType = {
  id: 'slash',
  swingDuration: 0.4,
  hitFraction: 0.5,
  clip: 'slash',
  stance: 'sword',
};
const shoot: RawAttackType = {
  id: 'shoot',
  swingDuration: 0.6,
  hitFraction: 0.5,
  clip: 'shoot',
  stance: 'bow',
  projectile: { speed: 400, sprite: 'arrow', height: 43 },
};

const swordsman: RawUnit = {
  id: 'swordsman',
  kind: 'melee',
  maxHp: 600,
  attack: 40,
  moveSpeed: 60,
  attackSpeed: 1,
  range: 30,
  knockback: 15,
  attackType: 'slash',
  traits: [],
  rig: 'humanoid',
  skin: 'swordsman_a',
  scale: 1,
};

describe('compileArena', () => {
  it('przelicza jednostki świata na podjednostki i sekundy na ticki', () => {
    expect(
      compileArena({
        width: 1000,
        playerSlots: [400, 340, 280, 220, 160],
        enemySlots: [600, 660, 720, 780, 840],
        timeLimit: 90,
      }),
    ).toEqual({
      width: 256_000,
      playerSlots: [102_400, 87_040, 71_680, 56_320, 40_960],
      enemySlots: [153_600, 168_960, 184_320, 199_680, 215_040],
      timeLimitTicks: 2700,
    });
  });
});

describe('compileUnit', () => {
  it('kompiluje jednostkę walczącą wręcz', () => {
    expect(compileUnit(swordsman, slash)).toEqual({
      id: 'swordsman',
      kind: 'melee',
      attackType: 'slash',
      summon: null,
      base: {
        maxHp: 600,
        attack: 40,
        moveStep: 512,
        range: 7680,
        knockback: 3840,
        attackInterval: 30,
        swingTicks: 12,
        hitTick: 6,
        projectileStep: 0,
        pierce: false,
        healAmount: 0,
        healInterval: 0,
        healTeam: false,
        enrageHpPercent: 0,
        enrageAttackPercent: 0,
        lifestealPercent: 0,
        splashRadius: 0,
        targetLast: false,
        doubleDamagePercent: 0,
        dodgePercent: 0,
        shieldPercent: 0,
        dotDamage: 0,
        dotInterval: 0,
        dotTicks: 0,
        dotKind: 0,
        chargePercent: 0,
        summon: null,
      },
      visual: {
        rig: 'humanoid',
        skin: 'swordsman_a',
        scale: 1,
        attackClip: 'slash',
        stance: 'sword',
        projectileSprite: null,
        projectileHeight: 0,
        portrait: null,
        summon: null,
      },
    });
  });

  it('tempo ataków: ataki na sekundę albo sekundy między atakami', () => {
    const { attackSpeed: _, ...noRate } = swordsman;
    // „Atk: 3,0” ze szkicu: atak co 3 sekundy, czyli co 90 ticków.
    expect(compileUnit({ ...noRate, attackInterval: 3 }, slash).base.attackInterval).toBe(90);
    expect(compileUnit({ ...noRate, attackInterval: 1.7 }, slash).base.attackInterval).toBe(51);
    expect(compileUnit({ ...noRate, attackSpeed: 0.8 }, slash).base.attackInterval).toBe(38);
    // Odstęp krótszy niż tick zaokrągla się do jednego ticka.
    expect(compileUnit({ ...noRate, attackInterval: 0.001 }, slash).base.attackInterval).toBe(1);
    expect(attackIntervalOf({ attackInterval: 2 })).toBe(60);
    expect(attackIntervalOf({ attackSpeed: 2 })).toBe(15);
  });

  it('przyzywacz niesie specyfikację i wygląd jednostki, którą przyzywa', () => {
    const sprout = compileUnit({ ...swordsman, id: 'sprout', maxHp: 100, skin: 'sprout' }, slash);
    const tree = compileUnit(
      { ...swordsman, id: 'tree', kind: 'summoner', attack: 0, summon: 'sprout' },
      slash,
      sprout,
    );
    expect(tree.kind).toBe('summoner');
    expect(tree.summon).toBe('sprout');
    expect(tree.base.summon).toBe(sprout.base);
    expect(tree.base.summon?.maxHp).toBe(100);
    expect(tree.visual.summon).toBe(sprout.visual);
    // Przyzywany sam nie przyzywa.
    expect(sprout.base.summon).toBeNull();
    expect(sprout.visual.summon).toBeNull();
  });

  it('wygląd strzelca wskazuje klip, postawę i sprite pocisku z typu ataku', () => {
    const archer: RawUnit = {
      ...swordsman,
      kind: 'ranged',
      attackType: 'shoot',
      skin: 'archer_a',
      scale: 1.2,
    };
    expect(compileUnit(archer, shoot).visual).toEqual({
      rig: 'humanoid',
      skin: 'archer_a',
      scale: 1.2,
      attackClip: 'shoot',
      stance: 'bow',
      projectileSprite: 'arrow',
      projectileHeight: 43,
      portrait: null,
      summon: null,
    });
  });

  it('kompiluje strzelca z krokiem pocisku', () => {
    const archer: RawUnit = {
      ...swordsman,
      id: 'archer',
      kind: 'ranged',
      moveSpeed: 50,
      attackSpeed: 0.8,
      range: 220,
      knockback: 0,
      attackType: 'shoot',
    };
    const { base } = compileUnit(archer, shoot);
    expect(base.moveStep).toBe(427);
    expect(base.range).toBe(56_320);
    expect(base.attackInterval).toBe(38);
    expect(base.swingTicks).toBe(18);
    expect(base.hitTick).toBe(9);
    expect(base.projectileStep).toBe(3413);
    expect(base.knockback).toBe(0);
  });

  it('wszystkie pola specyfikacji są liczbami całkowitymi', () => {
    const odd: RawUnit = {
      ...swordsman,
      moveSpeed: 47.3,
      attackSpeed: 1.37,
      range: 31.7,
      knockback: 12.2,
    };
    for (const value of Object.values(compileUnit(odd, slash).base)) {
      if (typeof value === 'number') expect(Number.isInteger(value)).toBe(true);
    }
  });
});

describe('cechy pasywne', () => {
  it('leczenie okresowe trafia do pól specyfikacji, z interwałem w tickach', () => {
    const healer: RawUnit = {
      ...swordsman,
      traits: [{ type: 'periodicHeal', target: 'team', amount: 20, interval: 2 }],
    };
    const { base } = compileUnit(healer, slash);
    expect(base.healAmount).toBe(20);
    expect(base.healInterval).toBe(60);
    expect(base.healTeam).toBe(true);
    expect(base.pierce).toBe(false);
  });

  it('leczenie siebie i bardzo krótki interwał', () => {
    const healer: RawUnit = {
      ...swordsman,
      traits: [{ type: 'periodicHeal', target: 'self', amount: 5, interval: 0.001 }],
    };
    const { base } = compileUnit(healer, slash);
    expect(base.healTeam).toBe(false);
    expect(base.healInterval).toBe(1);
  });

  it('szał zapisuje próg i premię w procentach', () => {
    const berserker: RawUnit = {
      ...swordsman,
      traits: [{ type: 'enrage', hpBelow: 40, attackBonus: 75 }],
    };
    const { base } = compileUnit(berserker, slash);
    expect([base.enrageHpPercent, base.enrageAttackPercent]).toEqual([40, 75]);
  });

  it('kradzież życia zapisuje procent', () => {
    const vampire: RawUnit = { ...swordsman, traits: [{ type: 'lifesteal', percent: 30 }] };
    expect(compileUnit(vampire, slash).base.lifestealPercent).toBe(30);
  });

  it('cios obszarowy przelicza promień na podjednostki', () => {
    const cleaver: RawUnit = { ...swordsman, traits: [{ type: 'splash', radius: 40 }] };
    expect(compileUnit(cleaver, slash).base.splashRadius).toBe(40 * 256);
  });

  it('targetLast ustawia flagę celowania w koniec szyku', () => {
    const archer: RawUnit = { ...swordsman, kind: 'ranged', attackType: 'shoot' };
    const spitter: RawUnit = { ...archer, traits: [{ type: 'targetLast' }] };
    expect(compileUnit(spitter, shoot).base.targetLast).toBe(true);
    expect(compileUnit(archer, shoot).base.targetLast).toBe(false);
  });

  it('rytm podwójnych obrażeń, unik i tarcza trafiają do specyfikacji jako procenty', () => {
    const fighter: RawUnit = {
      ...swordsman,
      traits: [
        { type: 'doubleDamage', percent: 20 },
        { type: 'dodge', percent: 70 },
        { type: 'shield', percent: 10 },
      ],
    };
    const { base } = compileUnit(fighter, slash);
    expect([base.doubleDamagePercent, base.dodgePercent, base.shieldPercent]).toEqual([20, 70, 10]);
  });

  it('krwawienie i trucizna: obrażenia tyknięcia, odstęp w tickach i liczba tyknięć', () => {
    // Ze szkicu Axina 2: 30 życia co sekundę przez 10 sekund; odstęp domyślny to sekunda.
    const bleeding: RawUnit = {
      ...swordsman,
      traits: [{ type: 'bleed', damage: 30, interval: 1, duration: 10 }],
    };
    const bleed = compileUnit(bleeding, slash).base;
    expect([bleed.dotDamage, bleed.dotInterval, bleed.dotTicks, bleed.dotKind]).toEqual([
      30, 30, 10, 0,
    ]);
    const poisoning: RawUnit = {
      ...swordsman,
      traits: [{ type: 'poison', damage: 15, interval: 0.5, duration: 4 }],
    };
    const poison = compileUnit(poisoning, slash).base;
    expect([poison.dotDamage, poison.dotInterval, poison.dotTicks, poison.dotKind]).toEqual([
      15, 15, 8, 1,
    ]);
    // Czas krótszy niż odstęp daje jedno tyknięcie, nigdy zero.
    const brief: RawUnit = {
      ...swordsman,
      traits: [{ type: 'poison', damage: 5, interval: 2, duration: 1 }],
    };
    expect(compileUnit(brief, slash).base.dotTicks).toBe(1);
  });

  it('podpalenie to trzeci rodzaj obrażeń w czasie (DOT_BURN = 2, ADR 0030)', () => {
    const burning: RawUnit = {
      ...swordsman,
      traits: [{ type: 'burn', damage: 10, interval: 1, duration: 2 }],
    };
    const burn = compileUnit(burning, slash).base;
    expect([burn.dotDamage, burn.dotInterval, burn.dotTicks, burn.dotKind]).toEqual([10, 30, 2, 2]);
  });

  it('szarża zapisuje premię w procentach', () => {
    const charger: RawUnit = { ...swordsman, traits: [{ type: 'charge', bonus: 200 }] };
    expect(compileUnit(charger, slash).base.chargePercent).toBe(200);
    expect(compileUnit(swordsman, slash).base.chargePercent).toBe(0);
  });

  it('pierce ustawia flagę i łączy się z leczeniem', () => {
    const piercer: RawUnit = {
      ...swordsman,
      kind: 'ranged',
      attackType: 'shoot',
      traits: [
        { type: 'pierce' },
        { type: 'periodicHeal', target: 'self', amount: 3, interval: 1 },
      ],
    };
    const { base } = compileUnit(piercer, shoot);
    expect(base.pierce).toBe(true);
    expect(base.healAmount).toBe(3);
    expect(base.healInterval).toBe(30);
  });

  it('jednostka bez cech ma wyzerowane pola cech', () => {
    const { base } = compileUnit(swordsman, slash);
    expect([base.pierce, base.healAmount, base.healInterval, base.healTeam]).toEqual([
      false,
      0,
      0,
      false,
    ]);
  });
});

describe('swingTicksOf i hitTickOf', () => {
  it('zamach trwa co najmniej 2 ticki, a trafienie wypada przed jego końcem', () => {
    const quick: RawAttackType = { ...slash, swingDuration: 0.01, hitFraction: 0.99 };
    expect(swingTicksOf(quick)).toBe(2);
    expect(hitTickOf(quick)).toBe(1);
  });

  it('trafienie nie wypada w ticku zerowym ani w ostatnim', () => {
    expect(hitTickOf({ ...slash, hitFraction: 0.01 })).toBe(1);
    expect(hitTickOf({ ...slash, hitFraction: 0.99 })).toBe(11);
  });
});
