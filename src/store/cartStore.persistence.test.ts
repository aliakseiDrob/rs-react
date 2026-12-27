import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { CartItem, Product } from '../types/index';
import { CART_STORAGE_KEY, selectSubtotal, selectTotalItems, useCartStore } from './cartStore';

const sampleProduct: Product = {
  id: 1,
  title: 'Canvas Backpack',
  price: 50,
  description: 'Durable everyday backpack.',
  category: 'bags',
  image: 'https://fakestoreapi.com',
  rating: { rate: 4.5, count: 80 },
};

const sampleCartItem: CartItem = {
  id: 1,
  title: 'Canvas Backpack',
  price: 50,
  image: 'https://fakestoreapi.com',
  quantity: 2,
};

beforeEach(() => {
  localStorage.clear();
  useCartStore.setState({ items: [] });
});

describe('cartStore persistence — writing to localStorage', () => {
  it('persists only items under dr-shop key across cart mutations', () => {
    useCartStore.getState().addItem(sampleProduct);
    useCartStore.getState().updateQuantity(sampleProduct.id, 3);

    const raw = localStorage.getItem(CART_STORAGE_KEY);
    expect(raw).not.toBeNull();

    const parsed: unknown = JSON.parse(raw ?? '{}');
    expect(parsed).toEqual({
      state: {
        items: [{ ...sampleCartItem, quantity: 3 }],
      },
      version: expect.any(Number),
    });

    useCartStore.getState().clearCart();
    expect(JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '{}')).toMatchObject({
      state: { items: [] },
    });
  });
});

describe('cartStore persistence — rehydration on startup', () => {
  it('rehydrates saved items synchronously when the store module loads', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        state: { items: [sampleCartItem] },
      }),
    );

    vi.resetModules();
    const freshModule = await import('./cartStore');
    const state = freshModule.useCartStore.getState();

    expect(state.items).toEqual([sampleCartItem]);
    expect(freshModule.selectTotalItems(state)).toBe(2);
    expect(freshModule.selectSubtotal(state)).toBe(100);
  });
});

describe('cartStore persistence — malformed data handling', () => {
  it('falls back to empty cart without throwing on malformed JSON', async () => {
    localStorage.setItem(CART_STORAGE_KEY, '{not-valid-json');

    await expect(useCartStore.persist.rehydrate()).resolves.toBeUndefined();
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('falls back to empty cart on invalid item shape and keeps actions working', async () => {
    localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify({
        state: {
          items: [{ id: 1, title: 'Broken', price: -10, quantity: 'two' }],
        },
      }),
    );

    await useCartStore.persist.rehydrate();
    expect(useCartStore.getState().items).toEqual([]);

    useCartStore.getState().addItem(sampleProduct);
    expect(selectTotalItems(useCartStore.getState())).toBe(1);
    expect(selectSubtotal(useCartStore.getState())).toBe(50);
  });
});
