// Ekran startowy: nazwa gry nad sceną, na której skład gracza stoi naprzeciw najbliższych
// przeciwników, i jeden przycisk prowadzący na mapę. Pod nim licznik rozegranych walk zapisanej gry.
import { useEffect, useRef } from 'preact/hooks';
import type { Game } from '../game/game.ts';
import { t } from '../game/i18n.ts';
import { gameVersion, versionLabel } from '../game/version.ts';
import { formatNumber } from './common.tsx';
import type { Gate } from './gate.ts';
import { FangMark, TallyMark } from './icons.tsx';

export function TitleScreen(props: { game: Game; gate: Gate }) {
  // Przycisk dostaje fokus, żeby Enter od razu zaczynał grę.
  const play = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    play.current?.focus();
  }, []);
  const { battles, levels } = props.game.save.value;
  // Nowa gra nie ma czego pokazać; zapis z postępem pokazuje licznik, nawet zerowy po migracji.
  const saved = battles > 0 || Object.keys(levels).length > 0;
  return (
    <div class="screen title">
      <header class="title-mark">
        <FangMark />
        <h1 class="title-name">{t('app.title')}</h1>
      </header>
      <div class="fight">
        <button
          ref={play}
          type="button"
          class="btn btn-primary btn-big"
          data-action="play"
          onClick={() => void props.gate.pass(() => props.game.openMap())}
        >
          {t('title.play')}
        </button>
        {saved && (
          <p class="title-battles" data-battles={battles}>
            <TallyMark />
            {t('common.battles', { count: formatNumber(battles) })}
          </p>
        )}
      </div>
      <p class="title-version">{t('app.version', { version: versionLabel(gameVersion) })}</p>
    </div>
  );
}
