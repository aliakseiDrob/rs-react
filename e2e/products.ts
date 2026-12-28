import type { Page } from '@playwright/test';
import type { Product } from '../src/types/index';

export const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Canvas Backpack',
    price: 50,
    description: 'Durable everyday backpack.',
    category: 'bags',
    image: 'https://fakestoreapi.com',
    rating: { rate: 4.5, count: 80 },
  },
  {
    id: 2,
    title: 'Cotton T-Shirt',
    price: 25,
    description: 'Soft organic cotton tee.',
    category: 'clothing',
    image: 'https://fakestoreapi.com',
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
