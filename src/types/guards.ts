import type { CartItem, Product, ProductRating } from './index';

export function isProductRating(value: unknown): value is ProductRating {
  return (
    typeof value === 'object' &&
    value !== null &&
    'rate' in value &&
    typeof value.rate === 'number' &&
    'count' in value &&
    typeof value.count === 'number'
  );
}

export function isProduct(value: unknown): value is Product {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (
    'id' in value &&
    typeof value.id === 'number' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'price' in value &&
    typeof value.price === 'number' &&
    'description' in value &&
    typeof value.description === 'string' &&
    'category' in value &&
    typeof value.category === 'string' &&
    'image' in value &&
    typeof value.image === 'string' &&
    'rating' in value &&
    isProductRating(value.rating)
  );
}

export function isProductArray(value: unknown): value is Product[] {
  return Array.isArray(value) && value.every((item) => isProduct(item));
}

export function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  return (
    'id' in value &&
    typeof value.id === 'number' &&
    Number.isFinite(value.id) &&
    'title' in value &&
    typeof value.title === 'string' &&
    'price' in value &&
    typeof value.price === 'number' &&
    Number.isFinite(value.price) &&
    value.price >= 0 &&
    'image' in value &&
    typeof value.image === 'string' &&
    'quantity' in value &&
    typeof value.quantity === 'number' &&
    Number.isInteger(value.quantity) &&
    value.quantity > 0
  );
}

export function isCartItemArray(value: unknown): value is CartItem[] {
  return Array.isArray(value) && value.every((item) => isCartItem(item));
}

export function extractValidCartItems(persistedState: unknown): CartItem[] {
  if (
    typeof persistedState === 'object' &&
    persistedState !== null &&
    'items' in persistedState &&
    isCartItemArray(persistedState.items)
  ) {
    return persistedState.items;
  }

  return [];
}
