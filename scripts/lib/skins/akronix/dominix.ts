// Dominix, Władca Akronix: boss finałowy gry, jedyny na ostatnim poziomie Cytadeli. Nie należy
// do pocztu szczepu, ale nosi jego znaki: czerwoną przepaskę z żarzącym się okiem, ciemne
// sukno i znak koła z krzyżem. Odróżnia go czarna zbroja z kolcami na naramiennikach, korona
// z kolców, wielka podarta peleryna i dwuręczny miecz z żarzącą się bruzdą. W grze ma skalę
// 2,2, więc części rysujemy w tych samych wymiarach co reszta szczepu.
import { union } from '../../raster.ts';
import { BONE, type PartCanvas, partCanvas, RAG_HARD, RUST } from '../kit.ts';
import { bandHead, emblem, slimTorso, wrapFore, wrapShin, wrapThigh, wrapUpper } from './body.ts';
import { BAND, CLOTH, EMBER, OLD_GOLD, type Tone } from './palette.ts';

/** Sczerniała stal zbroi Władcy. */
const IRON: Tone = { main: '#34333b', shade: '#19181f', light: '#5f5d6a', dark: '#050406' };

/** Okuta część zbroi: czarna stal z rdzą i jasną krawędzią od strony światła. */
function plate(c: PartCanvas, shape: ReturnType<PartCanvas['dot']>): void {
  const inside = c.form(shape, IRON, { rag: RAG_HARD, rim: 0.75 });
  c.patches(inside, RUST, 0.14, 1.8, 0.7);
}

function armour(c: PartCanvas): void {
  // Napierśnik ze złotym znakiem szczepu i złotym obszyciem.
  plate(c, c.box(0.4, -12.6, 5.2, 7.6, 2));
  c.fill(c.line(-3.6, -19.4, 4.6, -19.4, 0.45), OLD_GOLD.main);
  emblem(c, 0.9, -12.8, 3, OLD_GOLD.light);
  // Fartuchy płytowe nad biodrami i pas w barwach szczepu.
  plate(
    c,
    c.poly([
      [-4.6, -3.4],
      [5.4, -3.4],
      [5.8, 3.6],
      [0.6, 5],
      [-4.8, 3.4],
    ]),
  );
  c.form(c.box(0.4, -4.4, 5.4, 1.5, 0.5), BAND, { rag: RAG_HARD, shadow: 0.5 });
  c.ink(c.box(1.4, -4.4, 1.6, 1.2, 0.3), OLD_GOLD.main, OLD_GOLD.dark);
  // Naramienniki: tylny mniejszy, przedni ogromny, oba z kostnymi kolcami.
  for (const [x, y, r, spikes] of [
    [-3, -20.2, 4.6, 2],
    [2.2, -20, 6.4, 3],
  ] as const) {
    for (let i = 0; i < spikes; i++) {
      const sx = x - r * 0.55 + i * r * 0.55;
      c.ink(c.horn(sx, y - r * 0.3, sx - 1.4 + i * 0.6, y - r - 4.6, 1.3, 0.2), BONE, IRON.dark);
    }
    plate(c, c.oval(x, y, r, r * 0.6));
    c.fill(
      c.arc([x - r * 0.8, y + r * 0.2], [x, y + r * 0.75], [x + r * 0.8, y + r * 0.2], 0.3, 0.3),
      OLD_GOLD.main,
    );
  }
}

/** Głowa: blada czaszka z przepaską i okiem w żarze, na niej korona z kolców (dorysowana po postarzeniu głowy, więc lśni czyściej). */
function crownedHead(): PartCanvas {
  const c = bandHead({ hair: 'none', band: true, mouth: 'line', brows: true, salt: 151 });
  const spikes = [];
  for (const [x, top] of [
    [-5.4, -20.4],
    [-2.4, -23.4],
    [0.8, -25],
    [4, -23.4],
    [6.6, -20.6],
  ] as const) {
    spikes.push(c.horn(x, -14.4, x * 1.08, top, 1.5, 0.2));
  }
  const crown = c.form(union(c.box(0.7, -14.6, 7.2, 1.5, 0.5), ...spikes), IRON, {
    rag: RAG_HARD,
    rim: 0.7,
  });
  c.patches(crown, RUST, 0.12, 1.4, 0.6);
  c.fill(c.line(-6, -14.6, 7.4, -14.6, 0.35), OLD_GOLD.main);
  // Żarzący się kamień w środku korony.
  c.fill(c.dot(0.9, -14.8, 1.5), EMBER, 0.35);
  c.ink(c.dot(0.9, -14.8, 0.9), EMBER, BAND.dark);
  return c;
}

/** Dwuręczny miecz: szerokie czarne ostrze z żarzącą się bruzdą, jelec z kolcami. */
function greatsword(): PartCanvas {
  const c = partCanvas(-10, -11, 10, 50, 152);
  c.form(c.line(0, -7.6, 0, 1, 1), BAND, { rag: RAG_HARD, shadow: 0.5 });
  c.ink(c.dot(0, -8.4, 1.6), OLD_GOLD.main, OLD_GOLD.dark);
  const blade = c.form(c.horn(0, 3, 0, 47.6, 2.9, 0.3), IRON, { rag: RAG_HARD, rim: 0.8 });
  c.patches(blade, RUST, 0.12, 1.8, 0.7);
  c.fill(c.line(0, 6, 0, 38, 0.75), EMBER, 0.3);
  c.fill(c.line(0, 6, 0, 38, 0.32), EMBER, 0.9);
  // Jelec: pręt z zagiętymi do przodu kolcami.
  c.form(
    union(
      c.box(0, 2, 6.2, 1, 0.5),
      c.horn(-6, 2, -7.4, 6.4, 1, 0.2),
      c.horn(6, 2, 7.4, 6.4, 1, 0.2),
    ),
    IRON,
    { rag: RAG_HARD, rim: 0.6 },
  );
  c.ink(c.box(0, 2, 1.4, 1.4, 0.4), OLD_GOLD.main, OLD_GOLD.dark);
  return c.finish(0.6);
}

export function dominixParts(): Record<string, PartCanvas> {
  return {
    thigh: wrapThigh(CLOTH, 1.6),
    shin: wrapShin(IRON, 1.55, true),
    torso: slimTorso({
      cloak: 'grand',
      salt: 153,
      bounds: [-21, -33, 12, 14],
      over: armour,
    }),
    upper: wrapUpper(IRON, 1.6),
    fore: wrapFore(IRON, IRON, 1.6, OLD_GOLD),
    head: crownedHead(),
    weapon: greatsword(),
  };
}
