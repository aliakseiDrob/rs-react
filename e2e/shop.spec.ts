import { expect, test } from '@playwright/test';
import { stubProducts } from './products';

test.beforeEach(async ({ page }) => {
  await stubProducts(page);
});

test.describe('Mini-shop — catalog and cart operations', () => {
  test('adds product from catalog and updates live header badge and card controls', async ({
    page,
  }) => {
    await page.goto('/');

    await expect(
      page.getByRole('link', { name: /cart summary: 0 items, \$0\.00/iu }),
    ).toBeVisible();

    await page.getByRole('button', { name: 'Add Canvas Backpack to cart' }).click();

    await expect(
      page.getByRole('link', { name: /cart summary: 1 items, \$50\.00/iu }),
    ).toBeVisible();

    const controlsGroup = page.getByRole('group', {
      name: 'Quantity controls for Canvas Backpack',
    });
    await expect(controlsGroup).toBeVisible();
    await expect(controlsGroup.getByText('1')).toBeVisible();
  });

  test('updates quantities, removes items, and completes checkout on /cart', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Add Canvas Backpack to cart' }).click();
    await page.getByRole('button', { name: 'Add Cotton T-Shirt to cart' }).click();

    await page.getByRole('link', { name: /cart summary: 2 items, \$75\.00/iu }).click();

    await page.getByRole('button', { name: 'Increase quantity of Canvas Backpack' }).click();
    await expect(page.getByText('$125.00').first()).toBeVisible();

    await page.getByRole('button', { name: 'Remove Cotton T-Shirt from cart' }).click();
    await expect(page.getByRole('heading', { name: 'Cotton T-Shirt' })).toBeHidden();

    await page.getByRole('button', { name: 'Buy' }).click();
    await expect(page.getByText(/thank you for your order/iu)).toBeVisible();
  });
});

test.describe('Mini-shop — navigation, persistence, and theme', () => {
  test('preserves cart state across client-side navigation', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Add Canvas Backpack to cart' }).click();

    await page.getByRole('link', { name: /cart summary: 1 items, \$50\.00/iu }).click();
    await expect(page.getByRole('heading', { name: 'Canvas Backpack' })).toBeVisible();

    await page.getByRole('link', { name: '← Back to Catalog' }).click();
    await expect(
      page.getByRole('group', {
        name: 'Quantity controls for Canvas Backpack',
      }),
    ).toBeVisible();
  });

  test('persists cart state across full page reload', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Add Canvas Backpack to cart' }).click();
    await page.getByRole('button', { name: 'Increase quantity of Canvas Backpack' }).click();

    await page.reload();

    await expect(
      page.getByRole('link', { name: /cart summary: 2 items, \$100\.00/iu }),
    ).toBeVisible();

    await page.goto('/cart');
    await expect(page.getByRole('heading', { name: 'Canvas Backpack' })).toBeVisible();
    await expect(page.getByText('$100.00').first()).toBeVisible();
  });

  test('toggles light and dark themes and keeps chosen theme across routes', async ({ page }) => {
    await page.goto('/');

    const html = page.locator('html');
    await expect(html).toHaveAttribute('data-theme', 'light');

    await page.getByRole('button', { name: 'Switch to dark theme' }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.getByRole('link', { name: /cart summary: 0 items, \$0\.00/iu }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');

    await page.getByRole('link', { name: 'RsShop' }).click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });
});
