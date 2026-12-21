import { expect, test } from '@playwright/test';
import { mockCharactersApi } from './helpers';

test('renders 404 page for unknown route and navigates back to characters', async ({ page }) => {
  await mockCharactersApi(page);
  await page.goto('/does-not-exist');

  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  const backLink = page.getByRole('link', { name: 'Back to characters' });
  await expect(backLink).toHaveAttribute('href', '/characters?page=1');

  await backLink.click();

  await expect(page).toHaveURL(/\/characters\?page=1$/u);
  await expect(page.getByText('Rick Sanchez')).toBeVisible();
});

test('navigates to /about from the header link', async ({ page }) => {
  await mockCharactersApi(page);
  await page.goto('/characters?page=1');

  await page.getByRole('link', { name: 'About' }).click();

  await expect(page).toHaveURL(/\/about$/u);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});
