// Napisy końcowe (ADR 0029): po pierwszym pokonaniu bossa finałowego przewijają się w górę nad
// składem gracza stojącym w odbitej Cytadeli, jak w filmie. Kończą się planszą z podziękowaniem
// i przyciskiem powrotu na mapę; „Pomiń” od razu przenosi do tej planszy. Kto wyłączył animacje
// w systemie, dostaje napisy bez przewijania (CSS).
import { useSignal } from '@preact/signals';
import { useEffect, useRef } from 'preact/hooks';
import { finaleScore } from '../game/finale.ts';
import type { Game } from '../game/game.ts';
import { t } from '../game/i18n.ts';
import { formatBattleTime } from '../game/stats.ts';
import { formatNumber } from './common.tsx';
import type { Gate } from './gate.ts';
import { FangMark, TallyMark } from './icons.tsx';

const EPILOGUE = ['credits.epilogue.1', 'credits.epilogue.2', 'credits.epilogue.3'] as const;

export function CreditsScreen(props: { game: Game; gate: Gate }) {
  const { game, gate } = props;
  const ended = useSignal(false);
  const score = finaleScore(game.content, game.save.value);
  // Fokus na „Pomiń”, a po końcu napisów na powrót: Enter zawsze robi następny krok.
  const skip = useRef<HTMLButtonElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    (ended.value ? back : skip).current?.focus();
  }, [ended.value]);

  return (
    <div class="screen credits">
      <div class="credits-window">
        <div
          class="credits-roll"
          data-ended={ended.value}
          onAnimationEnd={() => {
            ended.value = true;
          }}
        >
          <FangMark />
          <h2 class="credits-title">{t('credits.title')}</h2>
          {EPILOGUE.map((key) => (
            <p key={key} class="credits-line">
              {t(key)}
            </p>
          ))}
          <h3 class="credits-head">{t('credits.score')}</h3>
          <p class="credits-line credits-score" data-battles={score.battles}>
            <TallyMark />
            {t('common.battles', { count: formatNumber(score.battles) })}
          </p>
          <p class="credits-line">
            {t('credits.time', { time: formatBattleTime(score.bestTicks) })}
          </p>
          <h3 class="credits-head">{t('credits.made')}</h3>
          <p class="credits-name">{t('credits.author')}</p>
          <p class="credits-thanks">{t('credits.thanks')}</p>
          <button
            ref={back}
            type="button"
            class="btn btn-primary btn-big"
            data-action="credits-back"
            onClick={() => void gate.pass(() => game.openMap())}
          >
            {t('credits.back')}
          </button>
        </div>
      </div>
      {!ended.value && (
        <button
          ref={skip}
          type="button"
          class="btn credits-skip"
          data-action="credits-skip"
          onClick={() => {
            ended.value = true;
          }}
        >
          {t('credits.skip')}
        </button>
      )}
    </div>
  );
}
