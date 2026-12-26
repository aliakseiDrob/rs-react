import type { Product, ProductRating } from '../types/index';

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
