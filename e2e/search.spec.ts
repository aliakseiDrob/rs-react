import { expect, test } from '@playwright/test';
import { mockCharactersApi, submitSearch } from './helpers';

test('filters characters by name, resets to page=1, and restores results on clear', async ({
  page,
}) => {
  await mockCharactersApi(page);
  await page.goto('/characters?page=2');

  await submitSearch(page, 'rick');

  await expect(page).toHaveURL(/\/characters\?page=1&search=rick$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
  await expect(page.getByText('Page 1 of 1')).toBeVisible();

  await submitSearch(page, '');

  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
  await expect(page.getByText('Page 1 of 2')).toBeVisible();
});

test('renders empty state and hides pagination when search has no matches', async ({ page }) => {
  await mockCharactersApi(page);
  await page.goto('/characters?page=1');

  await submitSearch(page, 'missing');

  await expect(page).toHaveURL(/\/characters\?page=1&search=missing$/u);
  await expect(page.getByText('Nothing found.')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Pagination' })).toBeHidden();
});
