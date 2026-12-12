// Ekran główny: mapa poziomów nad sceną, na której skład gracza stoi naprzeciw przeciwników
// wybranego poziomu. Mapa nie zmienia składu; do składu i sklepu prowadzą zakładki z boku.
// Gra ma kilka światów: mapa pokazuje świat wybranego poziomu (jego szlak, tło i nazwy),
// a duże strzałki po bokach przełączają ją na sąsiedni (WorldNav.tsx). W lewym dolnym rogu stoi
// kafel areny (ADR 0027), ten sam w każdym świecie: rywali na niej nie widać przed walką.
import { useSignal } from '@preact/signals';
import { levelNameKey } from '../content/i18n/keys.ts';
import { arenaBaseline, arenaReward } from '../game/arena.ts';
import type { Game } from '../game/game.ts';
import { t, tName } from '../game/i18n.ts';
import {
  heroView,
  isLevelUnlocked,
  isSquadEmpty,
  previousLevel,
  victoryRewards,
} from '../game/progress.ts';
import { runeTokens } from '../game/runes.ts';
import { SQUAD_SLOTS } from '../game/save-schema.ts';
import { stageFraction } from '../game/stage-geometry.ts';
import { formatBattleTime } from '../game/stats.ts';
import { BattleCount, formatNumber, Gold, Purse, unitName } from './common.tsx';
import type { Gate } from './gate.ts';
import { InfoButton } from './InfoButton.tsx';
import {
  ArenaIcon,
  BookIcon,
  Coin,
  FangMark,
  Gear,
  RuneMark,
  SquadIcon,
  TagIcon,
} from './icons.tsx';
import { Trail } from './MapTrail.tsx';
import { Settings } from './Settings.tsx';
import { WorldArrow, WorldHead } from './WorldNav.tsx';

const SLOTS = Array.from({ length: SQUAD_SLOTS }, (_, slot) => slot);

/** Tabliczka wybranego poziomu: nazwa i to, co da wygrana. */
function Plaque(props: { game: Game; level: string }) {
  const { game, level } = props;
  const { content } = game;
  const save = game.save.value;
  const rewards = victoryRewards(content, save, level);
  if (rewards === null) return null;
  const best = save.levels[level]?.bestTicks ?? null;
  return (
    <section class="plaque" data-details={level}>
      <h2 class="plaque-name">{tName(levelNameKey(level))}</h2>
      {/* Jedna linia pod nazwą: tabliczka nie może zasłonić pasków życia wysokich postaci. */}
      <p class="plaque-reward">
        <span>{t(rewards.firstClear ? 'map.reward' : 'map.reward.replay')}</span>
        <Gold amount={rewards.gold} />
        {rewards.runeToken && (
          <span class="token-reward">
            <RuneMark />
            {t('reward.runeToken')}
          </span>
        )}
        {best !== null && (
          <span class="plaque-best">{t('map.best', { time: formatBattleTime(best) })}</span>
        )}
      </p>
    </section>
  );
}

/** Tabliczka areny: nazwa i nagroda; zasady pod przyciskiem „i”. Rywali nie zdradza. */
function ArenaPlaque(props: { game: Game }) {
  const { game } = props;
  return (
    <section class="plaque" data-details="arena">
      <h2 class="plaque-name plaque-name-arena">
        {t('arena.name')}
        <InfoButton
          topic={t('arena.name')}
          lines={[t('arena.info.rivals'), t('arena.info.strength'), t('arena.info.reward')]}
        />
      </h2>
      <p class="plaque-reward">
        <span>{t('map.reward')}</span>
        <Gold amount={arenaReward(game.content, game.save.value)} />
      </p>
    </section>
  );
}

/** Kafel areny w rogu mapy: ten sam w każdym świecie, wybiera arenę w oglądanym świecie. */
/**
 * Kafel areny: czerwony, żeby odróżniał się od papierowych kafli poziomów, z nagrodą w rogu.
 * Nagrodę podaje też tabliczka, więc plakietka jest ukryta przed czytnikami ekranu.
 */
function ArenaTile(props: { game: Game; world: string | undefined; selected: boolean }) {
  const reward = arenaReward(props.game.content, props.game.save.value);
  return (
    <div class="tile-spot arena-spot">
      <button
        type="button"
        class="tile tile-arena"
        data-level="arena"
        aria-pressed={props.selected}
        onClick={() => props.game.openArena(props.world)}
      >
        <svg class="tile-shape" viewBox="0 0 100 80" preserveAspectRatio="none" aria-hidden="true">
          <polygon class="tile-shadow" points="4,6 96,2 92,58 50,78 8,58" />
          <polygon class="tile-face" points="4,6 96,2 92,58 50,78 8,58" />
        </svg>
        <ArenaIcon />
        <span class="tile-name">{t('arena.name')}</span>
        <span class="tile-reward" aria-hidden="true" data-gold={reward}>
          <Coin />
          {formatNumber(reward)}
        </span>
      </button>
    </div>
  );
}

export function MapScreen(props: {
  game: Game;
  gate: Gate;
  selected: string | null;
  /** Wybrana jest arena; `selected` wyznacza wtedy tylko świat mapy. */
  arena: boolean;
}) {
  const { game, gate, selected } = props;
  const onArena = props.arena;
  const { content } = game;
  const save = game.save.value;
  const settings = useSignal(false);
  const level = selected === null ? undefined : content.levels.get(selected);
  // Mapa pokazuje świat wybranego poziomu; strzałki wybierają poziom w sąsiednim świecie.
  const worldIndex = Math.max(
    0,
    content.worlds.findIndex((world) => world.id === level?.world),
  );
  const empty = isSquadEmpty(save);
  // Żeton do wydania widać na zakładce sklepu: tam jest drzewko run.
  const tokens = runeTokens(content, save);
  // Zablokowany poziom można obejrzeć (przeciwnicy, nagroda), ale nie da się na nim walczyć.
  const locked = !onArena && selected !== null && !isLevelUnlocked(content, save, selected);
  const worldId = content.worlds[worldIndex]?.id;
  // Arena pokazuje tylko, ilu rywali czeka: tylu, ilu stoi na poziomie, do którego równa siłę.
  const unknownRivals = onArena ? (arenaBaseline(content, save)?.enemies.length ?? 0) : 0;
  const unlocksAfter = locked && selected !== null ? previousLevel(content, selected) : null;
  const { arena } = content;

  return (
    <div class="screen map">
      <header class="corner-mark">
        <FangMark />
        <h1 class="wordmark">{t('app.title')}</h1>
      </header>
      <div class="corner-purse">
        <BattleCount game={game} />
        <Purse game={game} />
      </div>

      <nav class="rail" aria-label={t('nav.label')}>
        <button
          type="button"
          class="btn rail-btn"
          data-nav="squad"
          onClick={() => game.go({ name: 'squad' })}
        >
          <SquadIcon />
          {t('nav.squad')}
        </button>
        <button
          type="button"
          class="btn rail-btn"
          data-nav="heroes"
          onClick={() => game.openHeroes()}
        >
          <BookIcon />
          {t('nav.heroes')}
        </button>
        <button
          type="button"
          class="btn rail-btn"
          data-nav="shop"
          aria-label={
            tokens > 0 ? `${t('nav.shop')}: ${t('runes.tokens', { count: tokens })}` : undefined
          }
          onClick={() => game.go({ name: 'shop' })}
        >
          <TagIcon />
          {t('nav.shop')}
          {tokens > 0 && (
            <span class="rail-badge" data-tokens={tokens}>
              <RuneMark />
              {tokens}
            </span>
          )}
        </button>
        <button
          type="button"
          class="btn rail-btn"
          data-nav="settings"
          onClick={() => {
            settings.value = true;
          }}
        >
          <Gear />
          {t('nav.settings')}
        </button>
      </nav>

      <WorldHead game={game} worldIndex={worldIndex} />
      {content.worlds.length > 1 && (
        <>
          <WorldArrow game={game} worldIndex={worldIndex} step={-1} />
          <WorldArrow game={game} worldIndex={worldIndex} step={1} />
        </>
      )}
      <Trail game={game} worldIndex={worldIndex} selected={onArena ? null : selected} />
      <ArenaTile game={game} world={worldId} selected={onArena} />

      {onArena ? (
        <ArenaPlaque game={game} />
      ) : (
        selected !== null && <Plaque game={game} level={selected} />
      )}

      {/* Pod każdą postacią podpis: nazwa i liczba wzmocnień ponad wartości bazowe, u bohaterów
          gracza ulepszenia, u przeciwników ich poziom. Ten sam zapis po obu stronach. */}
      {SLOTS.map((slot) => {
        const heroId = save.squad[slot] ?? null;
        const view = heroId === null ? null : heroView(content, save, heroId);
        if (view === null) return null;
        return (
          <p
            key={slot}
            class="unit-tag unit-tag-hero"
            data-hero={view.hero.id}
            style={{ left: `${stageFraction(arena.playerSlots[slot] ?? 0, arena.width) * 100}%` }}
          >
            <span class="unit-name">{unitName(view.unitId)}</span>
            {view.hero.upgrades > 0 && <span class="unit-level">+{view.hero.upgrades}</span>}
          </p>
        );
      })}

      {Array.from({ length: unknownRivals }, (_, slot) => (
        <p
          key={slot}
          class="unit-tag unit-tag-enemy unit-tag-unknown"
          style={{ left: `${stageFraction(arena.enemySlots[slot] ?? 0, arena.width) * 100}%` }}
        >
          <span class="unit-name" title={t('arena.unknown')}>
            ?<span class="visually-hidden">{t('arena.unknown')}</span>
          </span>
        </p>
      ))}

      {!onArena &&
        level?.enemies.map((enemy) => (
          <p
            key={enemy.slot}
            class="unit-tag unit-tag-enemy"
            style={{
              left: `${stageFraction(arena.enemySlots[enemy.slot] ?? 0, arena.width) * 100}%`,
            }}
          >
            <span class="unit-name">{unitName(enemy.unit)}</span>
            {enemy.level > 0 && <span class="unit-level">+{enemy.level}</span>}
          </p>
        ))}

      <div class="fight">
        {(onArena || selected !== null) && (
          <button
            type="button"
            class="btn btn-primary btn-big"
            data-action="fight"
            disabled={empty || locked}
            onClick={() =>
              void gate.pass(() =>
                onArena
                  ? game.startArena(worldId ?? '')
                  : selected !== null && game.startBattle(selected),
              )
            }
          >
            {t('map.fight')}
          </button>
        )}
        {empty && <p class="fight-note">{t('map.squad.empty')}</p>}
        {unlocksAfter !== null && (
          <p class="fight-note" data-locked={selected}>
            {t('map.locked', { level: tName(levelNameKey(unlocksAfter)) })}
          </p>
        )}
      </div>

      {settings.value && (
        <Settings
          game={game}
          onClose={() => {
            settings.value = false;
          }}
        />
      )}
    </div>
  );
}
