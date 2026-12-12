// Stan gry w sygnałach: zapis, bieżąca scena i akcje gracza. Akcje wołają czyste reguły
// z progress.ts i po każdej zmianie zapisują grę. UI czyta sygnały i wywołuje akcje;
// żadna reguła gry nie leży w komponentach.
import { type Signal, signal } from '@preact/signals';
import type { Language } from '../content/i18n/index.ts';
import type { GameContent } from '../content/load.ts';
import type { CompiledLevel } from '../content/load-progression.ts';
import type { BattleSetup } from '../sim/types.ts';
import { arenaLevel, nextArenaSeed } from './arena.ts';
import { applyEvolve } from './evolution.ts';
import { isGameCompleted } from './finale.ts';
import { language } from './i18n.ts';
import {
  applyUpgrade,
  applyVictory,
  buyHero,
  currentLevel,
  equipRune,
  isLevelUnlocked,
  isSquadEmpty,
  newSave,
  placeInSquad,
  type Rewards,
  reconcileSave,
  removeFromSquad,
  worldEntryLevel,
} from './progress.ts';
import { unlockRune } from './runes.ts';
import { decodeSave, loadSave, type SaveStorage, storeSave } from './save.ts';
import type { BattleSpeed, Save } from './save-schema.ts';

export interface BattleOutcome {
  readonly outcome: 'win' | 'loss';
  readonly reason: 'eliminated' | 'mutual' | 'timeout';
  readonly ticks: number;
}

/**
 * Scena to wartość sygnału, nie ścieżka URL (docs/ARCHITECTURE.md §6.1). Gra otwiera się
 * ekranem startowym, z którego „Graj” prowadzi na mapę. Mapa jest ekranem głównym: z niej gracz
 * idzie do składu, informacji o bohaterach i sklepu i na nią wraca po walce. Skład zmienia się
 * tylko na ekranie składu: mapa pokazuje poziomy i zaczyna walkę bieżącym składem.
 */
export type Scene =
  | { readonly name: 'title' }
  /**
   * `selected` to poziom, którego przeciwników i nagrody pokazuje mapa; null, gdy gra nie ma
   * poziomów. Może być zablokowany: mapa pokazuje wtedy, co czeka gracza, ale walki nie zacznie.
   * Świat wybranego poziomu to świat, którego szlak i tło widać na mapie. `arena` – gracz
   * wybrał arenę (ADR 0027): mapa zostaje przy świecie wybranego poziomu, ale tabliczka, scena
   * i przycisk walki dotyczą areny.
   */
  | { readonly name: 'map'; readonly selected: string | null; readonly arena?: boolean }
  | { readonly name: 'squad' }
  /**
   * `line` to linia bohatera, której drzewo ewolucji pokazuje ekran (null, gdy gra nie ma
   * linii), a `form` wybrana w nim forma.
   */
  // `line` to id linii bohaterów albo szczepu wrogów, `form` wybrana forma albo postać.
  | { readonly name: 'heroes'; readonly line: string | null; readonly form: string | null }
  | { readonly name: 'shop' }
  /**
   * Walka na poziomie `level`. Na arenie `level` to ARENA_ID, a `arena` to wylosowani przy
   * wejściu rywale: scena niesie ich, bo zapis ma już ziarno następnej walki.
   */
  | { readonly name: 'battle'; readonly level: string; readonly arena?: CompiledLevel }
  | {
      readonly name: 'result';
      readonly level: string;
      readonly battle: BattleOutcome;
      /** Nagrody za wygraną; null po przegranej. */
      readonly rewards: Rewards | null;
      /** Walka na arenie: jej rywale i świat, do którego wraca mapa. */
      readonly arena?: CompiledLevel;
    }
  /** Napisy końcowe po pokonaniu bossa finałowego (ADR 0029). */
  | { readonly name: 'credits' };

/**
 * `ok` – gra zapisuje się w pamięci przeglądarki; `memory` – pamięć niedostępna, postęp zniknie
 * po zamknięciu karty; `blocked` – zapis pochodzi z nowszej wersji gry i nie wolno go nadpisać.
 */
export type StorageStatus = 'ok' | 'memory' | 'blocked';

export type ImportOutcome = 'ok' | 'corrupt' | 'newer';

export interface Game {
  readonly content: GameContent;
  readonly save: Signal<Save>;
  readonly scene: Signal<Scene>;
  readonly storage: Signal<StorageStatus>;
  /** Uszkodzony zapis trafił do kopii zapasowej i gra zaczęła od nowa; UI mówi o tym raz. */
  readonly recovered: Signal<boolean>;
  /** Wejście symulacji ostatniej walki, do raportu „Zgłoś problem”. */
  readonly lastBattle: Signal<BattleSetup | null>;

  go(scene: Scene): void;
  /**
   * Otwiera mapę z wybranym poziomem, także zablokowanym (do obejrzenia). Bez argumentu albo
   * dla nieznanego poziomu wybiera pierwszy poziom, którego gracz jeszcze nie przeszedł.
   */
  openMap(selected?: string): void;
  /**
   * Przełącza mapę na wskazany świat: wybiera w nim pierwszy nieprzeszły poziom, a w świecie
   * odbitym ostatni. Nieznany świat nic nie zmienia.
   */
  openWorld(world: string): void;
  /** Wybiera na mapie arenę, zostając przy wskazanym świecie (domyślnie świecie postępu). */
  openArena(world?: string): void;
  /** Pokazuje napisy końcowe; tylko po przejściu całej gry, inaczej nic nie robi. */
  openCredits(): void;
  /**
   * Otwiera informacje o bohaterach na wskazanej linii i formie. Bez linii albo dla nieznanej
   * linii: pierwsza linia; bez formy albo dla formy spoza linii: jej forma bazowa. Zamiast linii
   * można podać szczep wrogów (np. Akronix) i jedną z jego postaci; bez postaci: pierwsza z nich.
   */
  openHeroes(line?: string, form?: string): void;
  /**
   * Zaczyna walkę bieżącym składem i od razu liczy ją w licznik rozegranych walk (ADR 0028).
   * False, gdy skład jest pusty albo poziom zablokowany.
   */
  startBattle(level: string): boolean;
  /**
   * Zaczyna walkę na arenie bieżącym składem: losuje rywali z ziarna w zapisie i od razu zapisuje
   * ziarno następnej walki; walka wchodzi do licznika jak każda inna. `world` to świat, którego tło pokaże walka. False przy pustym składzie.
   */
  startArena(world: string): boolean;
  /** Kończy walkę: przy wygranej nalicza nagrody, zapisuje grę i pokazuje wynik. */
  finishBattle(level: string, battle: BattleOutcome): void;

  /** Kupuje w sklepie bohatera linii. False, gdy brakuje złota. */
  buyHero(line: string): boolean;
  upgrade(hero: number): boolean;
  /** Ewolucja w formę `target`, jedną z dróg wychodzących z bieżącej formy bohatera. */
  evolve(hero: number, target: string): boolean;
  equipRune(hero: number, slot: number, rune: string | null): boolean;
  /** Wydaje żeton run na runę drzewka. False, gdy brak żetonu albo runa nie jest następna. */
  unlockRune(rune: string): boolean;
  placeInSquad(hero: number, slot: number): boolean;
  removeFromSquad(slot: number): void;
  setLanguage(lang: Language): void;
  setBattleSpeed(speed: BattleSpeed): void;

  exportSave(): string;
  importSave(text: string): ImportOutcome;
  /** Zaczyna grę od nowa, zachowując język. */
  resetProgress(): void;
}

/** Losowe ziarno areny dla nowej gry; poza symulacją losowość jest dozwolona (ADR 0027). */
function randomSeed(): number {
  const values = new Uint32Array(1);
  globalThis.crypto?.getRandomValues(values);
  return values[0] ?? 0;
}

export interface GameOptions {
  readonly content: GameContent;
  readonly storage: SaveStorage | null;
  readonly gameVersion: string;
  /** Język nowej gry; wczytany zapis ma własny. */
  readonly preferredLanguage: Language;
}

export function createGame(options: GameOptions): Game {
  const { content, storage: saveStorage, gameVersion } = options;
  const loaded = loadSave(saveStorage);
  const initial =
    loaded.kind === 'ok'
      ? reconcileSave(content, loaded.save)
      : newSave(content, gameVersion, options.preferredLanguage, randomSeed());

  const save = signal<Save>(initial);
  const scene = signal<Scene>({ name: 'title' });
  const storage = signal<StorageStatus>(
    loaded.kind === 'newer' ? 'blocked' : loaded.kind === 'unavailable' ? 'memory' : 'ok',
  );
  const recovered = signal(loaded.kind === 'recovered');
  const lastBattle = signal<BattleSetup | null>(null);
  language.value = initial.settings.lang;

  /** Ustawia nowy zapis i utrwala go, o ile wolno. */
  const commit = (next: Save): void => {
    save.value = { ...next, gameVersion };
    if (storage.value === 'blocked') return;
    storage.value = storeSave(saveStorage, save.value) ? 'ok' : 'memory';
  };
  /** Wykonuje regułę zwracającą nowy zapis albo null (akcja niedozwolona). */
  const attempt = (next: Save | null): boolean => {
    if (next === null) return false;
    commit(next);
    return true;
  };

  const openMap = (selected?: string): void => {
    const known = selected !== undefined && content.levels.has(selected);
    scene.value = {
      name: 'map',
      selected: known ? selected : currentLevel(content, save.value),
    };
  };

  return {
    content,
    save,
    scene,
    storage,
    recovered,
    lastBattle,

    go(next) {
      scene.value = next;
    },
    openMap,
    openWorld(world) {
      const entry = worldEntryLevel(content, save.value, world);
      if (entry !== null) scene.value = { name: 'map', selected: entry };
    },
    openHeroes(line, form) {
      const tribe = line === undefined ? undefined : content.enemyTribes.get(line);
      if (tribe !== undefined) {
        const member = tribe.members.find((entry) => entry.unit === form) ?? tribe.members[0];
        scene.value = { name: 'heroes', line: tribe.id, form: member?.unit ?? null };
        return;
      }
      const [first] = content.lines.values();
      const shown = (line === undefined ? undefined : content.lines.get(line)) ?? first;
      if (shown === undefined) {
        scene.value = { name: 'heroes', line: null, form: null };
        return;
      }
      const known = form !== undefined && shown.forms.has(form);
      scene.value = { name: 'heroes', line: shown.id, form: known ? form : shown.base };
    },
    openArena(world) {
      const shown = world ?? content.levels.get(currentLevel(content, save.value) ?? '')?.world;
      const selected =
        (shown === undefined ? null : worldEntryLevel(content, save.value, shown)) ??
        currentLevel(content, save.value);
      scene.value = { name: 'map', selected, arena: true };
    },
    openCredits() {
      if (isGameCompleted(content, save.value)) scene.value = { name: 'credits' };
    },
    startBattle(level) {
      if (!isLevelUnlocked(content, save.value, level) || isSquadEmpty(save.value)) return false;
      commit({ ...save.value, battles: save.value.battles + 1 });
      scene.value = { name: 'battle', level };
      return true;
    },
    startArena(world) {
      if (isSquadEmpty(save.value)) return false;
      const rivals = arenaLevel(content, save.value, world);
      if (rivals === null) return false;
      commit({
        ...save.value,
        arenaSeed: nextArenaSeed(save.value.arenaSeed),
        battles: save.value.battles + 1,
      });
      scene.value = { name: 'battle', level: rivals.id, arena: rivals };
      return true;
    },
    finishBattle(level, battle) {
      const current = scene.value;
      const arena = current.name === 'battle' ? current.arena : undefined;
      if (arena !== undefined) {
        // Arena nie zalicza poziomu i nie daje żetonów: tylko złoto za wygraną.
        const rewards: Rewards | null =
          battle.outcome === 'win'
            ? { firstClear: false, gold: arena.gold, runeToken: false, arena: true }
            : null;
        if (rewards !== null) commit({ ...save.value, gold: save.value.gold + rewards.gold });
        scene.value = { name: 'result', level, battle, rewards, arena };
        return;
      }
      let rewards: Rewards | null = null;
      if (battle.outcome === 'win') {
        const won = applyVictory(content, save.value, level, battle.ticks);
        if (won !== null) {
          rewards = won.rewards;
          commit(won.save);
        }
      }
      scene.value = { name: 'result', level, battle, rewards };
    },

    buyHero: (line) => attempt(buyHero(content, save.value, line)),
    upgrade: (hero) => attempt(applyUpgrade(content, save.value, hero)),
    evolve: (hero, target) => attempt(applyEvolve(content, save.value, hero, target)),
    equipRune: (hero, slot, rune) => attempt(equipRune(content, save.value, hero, slot, rune)),
    unlockRune: (rune) => attempt(unlockRune(content, save.value, rune)),
    placeInSquad: (hero, slot) => attempt(placeInSquad(save.value, hero, slot)),
    removeFromSquad(slot) {
      commit(removeFromSquad(save.value, slot));
    },
    setLanguage(lang) {
      language.value = lang;
      commit({ ...save.value, settings: { ...save.value.settings, lang } });
    },
    setBattleSpeed(battleSpeed) {
      commit({ ...save.value, settings: { ...save.value.settings, battleSpeed } });
    },

    exportSave() {
      return JSON.stringify(save.value, null, 2);
    },
    importSave(text) {
      const decoded = decodeSave(text);
      if (decoded.kind !== 'ok') return decoded.kind;
      // Świadomy import zdejmuje blokadę: gracz sam wybrał zapis, którym chce grać.
      if (storage.value === 'blocked') storage.value = 'ok';
      commit(reconcileSave(content, decoded.save));
      language.value = save.value.settings.lang;
      openMap();
      return 'ok';
    },
    resetProgress() {
      commit(newSave(content, gameVersion, save.value.settings.lang, randomSeed()));
      openMap();
    },
  };
}
