import { expect, test } from '@playwright/test';

test('app loads and shows the catalog heading', async ({ page }) => {
  await page.route('https://fakestoreapi.com', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([]),
    });
  });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: /catalog/iu })).toBeVisible();
});
