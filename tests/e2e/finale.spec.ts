// Koniec gry (ADR 0029): boss finałowy sam na ostatnim poziomie, bez wpisu w Bohaterach;
// pierwsza wygrana z nim kończy grę napisami, które można pominąć i obejrzeć znowu w ustawieniach.
import { expect, test } from '@playwright/test';
import { collectErrors, play, readSave, seedSave } from './helpers.ts';

const hero = (id: number, line: string, form: string) => ({
  id,
  line,
  form,
  upgrades: 4,
  runes: [null, null],
});

const levels: Record<string, { cleared: boolean; bestTicks: number }> = {};
for (let world = 1; world <= 6; world++) {
  for (let level = 1; level <= 6; level++) {
    if (world < 6 || level < 6) levels[`w${world}_l${level}`] = { cleared: true, bestTicks: 900 };
  }
}

const SAVE = {
  saveVersion: 7,
  gameVersion: '0.4.0',
  gold: 0,
  // Skład kontrujący Władcę z balance/reference-squads.json (pole „finale”): wytrzymały front,
  // leczenie całej drużyny i strzelcy z tyłu. W pełni ulepszony pokonuje Władcę bez run.
  heroes: [
    hero(1, 'immortals', 'enigmatix'),
    hero(2, 'robots', 'whirl_bot'),
    hero(3, 'archer', 'archer_b2'),
    hero(4, 'plants', 'ice_ivy'),
    hero(5, 'beasts', 'ignitix'),
  ],
  nextHeroId: 6,
  runes: [],
  levels,
  arenaSeed: 1,
  battles: 70,
  squad: [1, 2, 3, 4, 5],
  settings: { lang: 'pl', battleSpeed: 4 },
};

test('boss finałowy, wygrana i napisy końcowe z wynikiem gracza', async ({ page }) => {
  const errors = collectErrors(page);
  await seedSave(page, SAVE);
  await play(page);

  // Mapa otwiera się na ostatnim poziomie: stoi na nim sam Dominix.
  await expect(page.locator('.plaque-name')).toHaveText('Tron Axinów');
  await expect(page.locator('.unit-tag-enemy .unit-name')).toHaveText(['Dominix']);
  // Przed przejściem gry ustawienia nie mają napisów końcowych.
  await page.locator('[data-nav="settings"]').click();
  await expect(page.locator('[data-action="credits"]')).toHaveCount(0);
  await page.locator('[data-action="close"]').click();

  await page.getByRole('button', { name: 'Walcz' }).click();
  const result = page.locator('.result-sheet');
  await expect(result).toHaveAttribute('data-outcome', 'win', { timeout: 90_000 });
  await expect(result.locator('.result-finale')).toHaveText(
    'Władca Akronix upadł. Wszystkie światy są wolne.',
  );
  await result.getByRole('button', { name: 'OK' }).click();

  // Napisy: epilog, wynik z licznika walk (z tą walką) i twórca gry.
  const credits = page.locator('.credits');
  await expect(credits.locator('.credits-title')).toHaveText('Koniec najazdu');
  await expect(credits.locator('.credits-score')).toHaveAttribute('data-battles', '71');
  await expect(credits).toContainText('Dziękujemy za grę!');
  await page.getByRole('button', { name: 'Pomiń' }).click();
  await expect(page.getByRole('button', { name: 'Pomiń' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Wróć na mapę' }).click();
  await expect(page.locator('.map')).toBeVisible();
  expect((await readSave(page)).levels).toMatchObject({ w6_l6: { cleared: true } });

  // Po przejściu gry napisy można obejrzeć znowu z ustawień.
  await page.locator('[data-nav="settings"]').click();
  await page.locator('[data-action="credits"]').click();
  await expect(page.locator('.credits-title')).toHaveText('Koniec najazdu');
  expect(errors).toEqual([]);
});

test('Bohaterowie nie pokazują bossa finałowego w szczepie Akronix', async ({ page }) => {
  const errors = collectErrors(page);
  await seedSave(page, SAVE);
  await play(page);
  await page.getByRole('button', { name: 'Bohaterowie' }).click();
  const heroes = page.locator('.screen.heroes');
  await heroes.getByRole('button', { name: 'Akronix' }).click();
  const roster = heroes.getByRole('list', { name: 'Poczet szczepu' });
  await expect(roster.locator('.tree-name')).toHaveCount(10);
  await expect(roster).not.toContainText('Dominix');
  expect(errors).toEqual([]);
});
