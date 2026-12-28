import { useCallback, useEffect, useRef, useState } from 'react';
import { isProductArray } from '../types/guards';
import type { Product } from '../types/index';

const PRODUCTS_URL = 'https://fakestoreapi.com/products';

export interface UseProductsResult {
  products: Product[];
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

async function fetchProductsList(signal: AbortSignal): Promise<Product[]> {
  const response = await fetch(PRODUCTS_URL, { signal });

  if (!response.ok) {
    throw new Error(`Failed to fetch products (HTTP ${response.status})`);
  }

  const data: unknown = await response.json();

  if (!isProductArray(data)) {
    throw new Error('Invalid products response format');
  }

  return data;
}

export function useProducts(): UseProductsResult {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const loadProducts = useCallback(() => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    fetchProductsList(controller.signal)
      .then((data) => {
        if (controller.signal.aborted) {
          return;
        }
        setProducts(data);
        setIsLoading(false);
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        const message = err instanceof Error ? err.message : 'Unable to load products';
        setError(message);
        setIsLoading(false);
      });
  }, []);

  const retry = useCallback(() => {
    setIsLoading(true);
    setError(null);
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    loadProducts();

    return () => {
      controllerRef.current?.abort();
    };
  }, [loadProducts]);

  return { products, isLoading, error, retry };
}
