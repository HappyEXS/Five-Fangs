// Licznik rozegranych walk (ADR 0028): widać go na ekranie startowym przy zapisanej grze, przy
// sakiewce na mapie i w sklepie oraz w walce. Walka liczy się przy wejściu, także przerwana.
import { expect, test } from '@playwright/test';
import { collectErrors, readSave, seedSave } from './helpers.ts';

const SAVE = {
  saveVersion: 7,
  gameVersion: '0.4.0',
  gold: 100,
  heroes: [
    { id: 1, line: 'swordsman', form: 'swordsman_a', upgrades: 0, runes: [null, null] },
    { id: 2, line: 'archer', form: 'archer_a', upgrades: 0, runes: [null, null] },
  ],
  nextHeroId: 3,
  runes: [],
  levels: { w1_l1: { cleared: true, bestTicks: 500 } },
  arenaSeed: 12345,
  battles: 1257,
  squad: [1, 2, null, null, null],
  settings: { lang: 'pl', battleSpeed: 1 },
};

test('licznik walk: ekran startowy, mapa, sklep i walka; wyjście z walki też się liczy', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await seedSave(page, SAVE);
  await page.goto('/');
  await expect(page.locator('.title-battles')).toHaveText('Rozegrane walki: 1 257');

  await page.getByRole('button', { name: 'Graj' }).click();
  const count = page.locator('.corner-purse .battle-count');
  await expect(count).toHaveAttribute('data-battles', '1257');
  await expect(count).toContainText('1 257');

  await page.locator('[data-nav="shop"]').click();
  await expect(page.locator('.screen-head .battle-count')).toHaveAttribute('data-battles', '1257');
  await page.getByRole('button', { name: 'Wróć' }).click();

  await page.getByRole('button', { name: 'Walcz' }).click();
  await expect(page.locator('.hud-level .battle-count')).toHaveAttribute('data-battles', '1258');
  expect((await readSave(page)).battles).toBe(1258);
  await page.getByRole('button', { name: 'Wyjdź' }).click();
  await expect(count).toHaveAttribute('data-battles', '1258');
  expect(errors).toEqual([]);
});

test('nowa gra nie pokazuje licznika na ekranie startowym', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Graj' })).toBeVisible();
  await expect(page.locator('.title-battles')).toHaveCount(0);
  await page.getByRole('button', { name: 'Graj' }).click();
  await expect(page.locator('.corner-purse .battle-count')).toHaveAttribute('data-battles', '0');
  expect(errors).toEqual([]);
});
