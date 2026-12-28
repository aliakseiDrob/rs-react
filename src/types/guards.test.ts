import { describe, expect, it } from 'vitest';
import { extractValidCartItems, isCartItem, isProduct } from './guards';

describe('type guards — edge cases', () => {
  it('returns false for null and primitive values in isProduct and isCartItem', () => {
    expect(isProduct(null)).toBe(false);
    expect(isProduct('string')).toBe(false);

    expect(isCartItem(null)).toBe(false);
    expect(isCartItem(42)).toBe(false);
  });

  it('rejects negative prices in isCartItem and extracts valid arrays', () => {
    expect(
      isCartItem({
        id: 1,
        title: 'Item',
        price: -5,
        image: 'https://fakestoreapi.com',
        quantity: 1,
      }),
    ).toBe(false);

    const validItem = {
      id: 1,
      title: 'Item',
      price: 10,
      image: 'https://fakestoreapi.com',
      quantity: 2,
    };

    expect(extractValidCartItems({ items: [validItem] })).toEqual([validItem]);
    expect(extractValidCartItems(null)).toEqual([]);
  });
});
