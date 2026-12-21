import { expect, test } from '@playwright/test';
import { mockCharactersApi } from './helpers';

test('switches pages, preserves page across reload and history, and marks active page', async ({
  page,
}) => {
  await mockCharactersApi(page);
  await page.goto('/');

  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByRole('heading', { level: 1, name: 'Character Catalog' })).toBeVisible();
  await expect(page.getByRole('link', { name: '1' })).toHaveAttribute('aria-current', 'page');

  await page.getByRole('link', { name: '2' }).click();

  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByText('Aqua Morty')).toBeVisible();
  await expect(page.getByRole('link', { name: '2' })).toHaveAttribute('aria-current', 'page');

  await page.reload();

  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByText('Aqua Morty')).toBeVisible();
  await expect(page.getByRole('link', { name: '2' })).toHaveAttribute('aria-current', 'page');

  await page.goBack();
  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();

  await page.goForward();
  await expect(page).toHaveURL(/\/characters\?page=2$/u);
  await expect(page.getByText('Aqua Morty')).toBeVisible();
});

test('normalizes out-of-range page back to page=1', async ({ page }) => {
  await mockCharactersApi(page);
  await page.goto('/characters?page=999');

  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});
