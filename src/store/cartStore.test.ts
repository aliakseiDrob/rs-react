import { beforeEach, describe, expect, it } from 'vitest';
import {
  selectItemQuantity,
  selectLineTotal,
  selectSubtotal,
  selectTotalItems,
  useCartStore,
} from './cartStore';
import type { CartItem, Product } from '../types/index';

const mockProduct1: Product = {
  id: 1,
  title: 'Fjallraven - Foldsack No. 1 Backpack',
  price: 109.95,
  description: 'Your perfect pack for everyday use and walks in the forest.',
  category: "men's clothing",
  image: 'https://fakestoreapi.com',
  rating: {
    rate: 3.9,
    count: 120,
  },
};

const mockProduct2: Product = {
  id: 2,
  title: 'Mens Casual Premium Slim Fit T-Shirts',
  price: 22.3,
  description: 'Slim-fitting style, contrast raglan long sleeve.',
  category: "men's clothing",
  image: 'https://fakestoreapi.com',
  rating: {
    rate: 4.1,
    count: 259,
  },
};

beforeEach(() => {
  useCartStore.setState({ items: [] });
});

describe('useCartStore — adding items', () => {
  it('starts with an empty items array', () => {
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('adds a new product with quantity 1 and only snapshot fields', () => {
    useCartStore.getState().addItem(mockProduct1);

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0]).toEqual({
      id: mockProduct1.id,
      title: mockProduct1.title,
      price: mockProduct1.price,
      image: mockProduct1.image,
      quantity: 1,
    });
    const keys = Object.keys(items[0]);
    expect(keys).toHaveLength(5);
    expect(keys).toEqual(expect.arrayContaining(['id', 'title', 'price', 'image', 'quantity']));
  });

  it('increments quantity when adding an existing product without duplicating the line', () => {
    useCartStore.getState().addItem(mockProduct1);
    useCartStore.getState().addItem(mockProduct1);

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].quantity).toBe(2);
  });

  it('updates state immutably without mutating previous array or item references', () => {
    useCartStore.getState().addItem(mockProduct1);
    const itemsAfterFirstAdd = useCartStore.getState().items;
    const firstItemRef = itemsAfterFirstAdd[0];

    useCartStore.getState().addItem(mockProduct1);
    const itemsAfterSecondAdd = useCartStore.getState().items;

    expect(itemsAfterSecondAdd).not.toBe(itemsAfterFirstAdd);
    expect(itemsAfterSecondAdd[0]).not.toBe(firstItemRef);
    expect(itemsAfterFirstAdd[0].quantity).toBe(1);
    expect(itemsAfterSecondAdd[0].quantity).toBe(2);
  });
});

describe('useCartStore — updating, removing, and clearing', () => {
  it('removes only the matching product on removeItem', () => {
    useCartStore.getState().addItem(mockProduct1);
    useCartStore.getState().addItem(mockProduct2);

    useCartStore.getState().removeItem(mockProduct1.id);

    const { items } = useCartStore.getState();
    expect(items).toHaveLength(1);
    expect(items[0].id).toBe(mockProduct2.id);
  });

  it('updates quantity and removes item when quantity is 0 or negative', () => {
    useCartStore.getState().addItem(mockProduct1);
    useCartStore.getState().addItem(mockProduct2);

    useCartStore.getState().updateQuantity(mockProduct1.id, 4);
    expect(useCartStore.getState().items[0].quantity).toBe(4);

    useCartStore.getState().updateQuantity(mockProduct1.id, 0);
    expect(
      useCartStore.getState().items.find((item) => item.id === mockProduct1.id),
    ).toBeUndefined();

    useCartStore.getState().updateQuantity(mockProduct2.id, -2);
    expect(useCartStore.getState().items).toEqual([]);
  });

  it('empties the cart on clearCart', () => {
    useCartStore.getState().addItem(mockProduct1);
    useCartStore.getState().addItem(mockProduct2);

    useCartStore.getState().clearCart();

    expect(useCartStore.getState().items).toEqual([]);
  });
});

describe('useCartStore — selectors', () => {
  it('calculates total items, subtotal, item quantity, and line total accurately', () => {
    useCartStore.getState().addItem(mockProduct1);
    useCartStore.getState().addItem(mockProduct1);
    useCartStore.getState().addItem(mockProduct2);

    const state = useCartStore.getState();

    expect(selectTotalItems(state)).toBe(3);
    expect(selectSubtotal(state)).toBeCloseTo(109.95 * 2 + 22.3, 2);

    expect(selectItemQuantity(mockProduct1.id)(state)).toBe(2);
    expect(selectItemQuantity(999)(state)).toBe(0);

    const firstCartItem: CartItem = state.items[0];
    expect(selectLineTotal(firstCartItem)).toBeCloseTo(219.9, 2);
  });
});
