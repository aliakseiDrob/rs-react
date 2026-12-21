import { expect, test } from '@playwright/test';
import { mockCharactersApi, openCharacter } from './helpers';

test('opens, closes, and reopens character detail via Back while keeping context', async ({
  page,
}) => {
  await mockCharactersApi(page);
  await page.goto('/characters?page=1&search=rick');

  await openCharacter(page, 'Rick Sanchez');

  await expect(page).toHaveURL(/\/characters\/1\?page=1&search=rick$/u);
  await expect(page.getByRole('complementary', { name: 'Rick Sanchez' })).toBeVisible();

  await page.getByRole('link', { name: 'Close details' }).click();

  await expect(page).toHaveURL(/\/characters\?page=1&search=rick$/u);
  await expect(page.getByRole('complementary', { name: 'Rick Sanchez' })).toBeHidden();

  await page.goBack();

  await expect(page).toHaveURL(/\/characters\/1\?page=1&search=rick$/u);
  await expect(page.getByRole('complementary', { name: 'Rick Sanchez' })).toBeVisible();
});

test('supports direct deep link and reload on character detail', async ({ page }) => {
  await mockCharactersApi(page);
  await page.goto('/characters/1?page=1&search=rick');

  await expect(page.getByRole('complementary', { name: 'Rick Sanchez' })).toBeVisible();

  await page.reload();

  await expect(page).toHaveURL(/\/characters\/1\?page=1&search=rick$/u);
  await expect(page.getByRole('complementary', { name: 'Rick Sanchez' })).toBeVisible();
});

test('shows detail 404 alert for missing numeric and non-numeric ids', async ({ page }) => {
  await mockCharactersApi(page);
  await page.goto('/characters/9999?page=1');

  await expect(page.getByText('Rick Sanchez')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Not found' })).toBeVisible();

  await page.goto('/characters/abc?page=1');

  await expect(page.getByText('Rick Sanchez')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Not found' })).toBeVisible();
});
