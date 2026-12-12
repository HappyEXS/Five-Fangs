// Koniec gry (ADR 0029): ostatni poziom z bossem finałowym i napisy końcowe po jego pierwszym
// przejściu. Boss finałowy to postać spoza szczepów: nie jest formą żadnej linii bohaterów ani
// członkiem szczepu wrogów, więc nie ma go w Bohaterach, a arena go nie losuje.
import type { GameContent } from '../content/load.ts';
import { isLevelCleared, levelOrder } from './progress.ts';
import type { Save } from './save-schema.ts';

/** Ostatni poziom gry; jego pierwsze przejście kończy grę napisami. */
export function finalLevel(content: GameContent): string | null {
  return levelOrder(content).at(-1) ?? null;
}

/** Postać spoza szczepów: boss, który stoi tylko na swoim poziomie. */
export function isSoloBoss(content: GameContent, unitId: string): boolean {
  for (const line of content.lines.values()) if (line.forms.has(unitId)) return false;
  for (const tribe of content.enemyTribes.values()) {
    if (tribe.members.some((member) => member.unit === unitId)) return false;
  }
  return true;
}

/** Gracz przeszedł grę: ostatni poziom jest zaliczony (poziomy odblokowują się po kolei). */
export function isGameCompleted(content: GameContent, save: Save): boolean {
  const last = finalLevel(content);
  return last !== null && isLevelCleared(save, last);
}

/** Wynik gracza do napisów: rozegrane walki i suma najlepszych czasów poziomów w tickach. */
export interface FinaleScore {
  readonly battles: number;
  readonly bestTicks: number;
}

export function finaleScore(content: GameContent, save: Save): FinaleScore {
  let bestTicks = 0;
  for (const id of levelOrder(content)) bestTicks += save.levels[id]?.bestTicks ?? 0;
  return { battles: save.battles, bestTicks };
}
