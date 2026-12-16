// Arena (ADR 0027): dodatkowy poziom do zdobywania złota, ten sam w każdym świecie. Rywali nie
// widać przed walką, wygrana daje złoto następnego poziomu i nie zalicza żadnego poziomu.
import { expect, test } from '@playwright/test';
import { collectErrors, play, readSave, seedSave } from './helpers.ts';

const hero = (id: number, line: string, form: string, upgrades: number) => ({
  id,
  line,
  form,
  upgrades,
  runes: [null, null],
});

const SAVE = {
  saveVersion: 6,
  gameVersion: '0.4.0',
  gold: 100,
  // Mocny skład: arena dorównuje pierwszemu poziomowi, więc walka kończy się szybko wygraną.
  heroes: [
    hero(1, 'swordsman', 'swordsman_b2', 4),
    hero(2, 'archer', 'archer_b2', 4),
    hero(3, 'robots', 'titan_bot', 4),
  ],
  nextHeroId: 4,
  runes: [],
  levels: { w1_l1: { cleared: true, bestTicks: 500 } },
  arenaSeed: 12345,
  squad: [1, 3, 2, null, null],
  settings: { lang: 'pl', battleSpeed: 4 },
};

test('arena: kafel w każdym świecie, ukryci rywale, złoto za wygraną bez zaliczania poziomu', async ({
  page,
}) => {
  const errors = collectErrors(page);
  await seedSave(page, SAVE);
  await play(page);

  // Kafel areny stoi w każdym świecie, także w tym, do którego gracz jeszcze nie doszedł.
  const tile = page.locator('[data-level="arena"]');
  await expect(tile.locator('.tile-name')).toHaveText('Arena');
  await page.getByRole('button', { name: /^Następny świat/ }).click();
  await expect(page.locator('.world-name')).toHaveText('Mechanus town');
  await expect(tile).toBeVisible();

  // Wybrana arena: świat mapy zostaje, tabliczka podaje nagrodę następnego poziomu (Most
  // zwodzony), a zamiast rywali stoją znaki zapytania.
  await tile.click();
  await expect(tile).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.world-name')).toHaveText('Mechanus town');
  const plaque = page.locator('.plaque');
  await expect(plaque.locator('.plaque-name')).toHaveText('Arena');
  const reward = Number(
    (await plaque.locator('.gold-amount').textContent())?.replace(/\D/g, '') ?? '0',
  );
  expect(reward).toBeGreaterThan(0);
  // Ta sama nagroda stoi w rogu kafla.
  await expect(tile.locator('.tile-reward')).toHaveAttribute('data-gold', String(reward));
  await expect(page.locator('.unit-tag-unknown')).toHaveCount(2);
  await expect(page.locator('.unit-tag-enemy .unit-level')).toHaveCount(0);
  await plaque.getByRole('button', { name: 'Informacje: Arena' }).click();
  await expect(page.locator('.info-popup')).toContainText('Rywale są losowani przed każdą walką');
  await page.keyboard.press('Escape');

  // Walka: ziarno następnej walki zapisuje się od razu przy wejściu.
  await page.getByRole('button', { name: 'Walcz' }).click();
  await expect(page.locator('.hud-name')).toHaveText('Arena');
  await expect(page.locator('.hud-faces-enemy .hud-face')).toHaveCount(2);
  expect((await readSave(page)).arenaSeed).not.toBe(SAVE.arenaSeed);
  const result = page.locator('.result-sheet');
  await expect(result).toHaveAttribute('data-outcome', 'win', { timeout: 90_000 });
  await expect(result).toContainText('Arena');
  await expect(result.locator('.rewards')).toContainText(`+${reward} złota`);
  await expect(result).not.toContainText('Powtórka');

  // Złoto przybyło, ale żaden nowy poziom nie jest zaliczony; OK wraca do areny w tym świecie.
  const save = await readSave(page);
  expect(save.gold).toBe(SAVE.gold + reward);
  expect(Object.keys(save.levels as object)).toEqual(['w1_l1']);
  await result.getByRole('button', { name: 'OK' }).click();
  await expect(tile).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.world-name')).toHaveText('Mechanus town');
  await expect(page.locator('.purse')).toHaveAttribute('data-gold', String(SAVE.gold + reward));

  // Kafel poziomu wyłącza arenę.
  await page.locator('[data-level="w2_l1"]').click();
  await expect(tile).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('.unit-tag-unknown')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('arena mieści się na mapie w małym oknie i po angielsku', async ({ page }) => {
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 700, height: 620 });
  await seedSave(page, { ...SAVE, settings: { lang: 'en', battleSpeed: 1 } });
  await page.goto('/');
  await page.getByRole('button', { name: 'Play' }).click();
  const tile = page.locator('[data-level="arena"]');
  await tile.click();
  await expect(page.locator('.plaque-name')).toHaveText('Arena');
  await expect(page.locator('.plaque')).toContainText('For winning');
  const box = await tile.boundingBox();
  const stage = await page.locator('#stage').boundingBox();
  if (box === null || stage === null) throw new Error('no tile or stage box');
  expect(box.x).toBeGreaterThanOrEqual(stage.x);
  expect(box.y + box.height).toBeLessThanOrEqual(stage.y + stage.height);
  expect(errors).toEqual([]);
});
