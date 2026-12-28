import type { Page } from '@playwright/test';
import type { Product } from '../src/types/index';

const placeholderSvg =
  "data:image/svg+xml,%3Csvg xmlns='http://w3.org' width='100' height='100'%3E%3Crect width='100' height='100' fill='%23cbd5e1'/%3E%3C/svg%3E";

export const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Canvas Backpack',
    price: 50,
    description: 'Durable everyday backpack.',
    category: 'bags',
    image: placeholderSvg,
    rating: { rate: 4.5, count: 80 },
  },
  {
    id: 2,
    title: 'Cotton T-Shirt',
    price: 25,
    description: 'Soft organic cotton tee.',
    category: 'clothing',
    image: placeholderSvg,
    rating: { rate: 4.2, count: 45 },
  },
];

export async function stubProducts(page: Page, products: Product[] = mockProducts): Promise<void> {
  await page.route('**/products', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify(products),
    });
  });
}
