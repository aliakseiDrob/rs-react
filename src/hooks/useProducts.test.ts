import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { useProducts } from './useProducts';
import type { Product } from '../types/index';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Fjallraven - Foldsack No. 1 Backpack',
    price: 109.95,
    description: 'Your perfect pack for everyday use and walks in the forest.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com',
    rating: { rate: 3.9, count: 120 },
  },
  {
    id: 2,
    title: 'Mens Casual Premium Slim Fit T-Shirts',
    price: 22.3,
    description: 'Slim-fitting style, contrast raglan long sleeve.',
    category: "men's clothing",
    image: 'https://fakestoreapi.com',
    rating: { rate: 4.1, count: 259 },
  },
];

type MockFetchResponse = Pick<Response, 'ok' | 'status' | 'json'>;

function createMockResponse(ok: boolean, status: number, data: unknown): Response {
  const response: MockFetchResponse = {
    ok,
    status,
    json: () => Promise.resolve(data),
  };
  return response as Response;
}

let fetchSpy: MockInstance<typeof globalThis.fetch>;

beforeEach(() => {
  fetchSpy = vi.spyOn(globalThis, 'fetch');
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useProducts — initial fetch', () => {
  it('starts loading, then resolves with products', async () => {
    fetchSpy.mockResolvedValueOnce(createMockResponse(true, 200, mockProducts));

    const { result } = renderHook(() => useProducts());

    expect(result.current.isLoading).toBe(true);
    expect(result.current.products).toEqual([]);
    expect(result.current.error).toBeNull();

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.products).toEqual(mockProducts);
    expect(result.current.error).toBeNull();
  });

  it('sets error and keeps products empty on non-OK HTTP response', async () => {
    fetchSpy.mockResolvedValueOnce(createMockResponse(false, 500, {}));

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.products).toEqual([]);
    expect(result.current.error).toContain('500');
  });
});

describe('useProducts — validation and network errors', () => {
  it('sets error when response payload has invalid format', async () => {
    fetchSpy.mockResolvedValueOnce(createMockResponse(true, 200, [{ id: 'not-a-number' }]));

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.products).toEqual([]);
    expect(result.current.error).toBe('Invalid products response format');
  });

  it('sets error message when fetch rejects with a network failure', async () => {
    fetchSpy.mockRejectedValueOnce(new Error('Network down'));

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.products).toEqual([]);
    expect(result.current.error).toBe('Network down');
  });
});

describe('useProducts — retry after error', () => {
  it('retries fetching after an error, clears error, and populates products', async () => {
    fetchSpy
      .mockResolvedValueOnce(createMockResponse(false, 503, {}))
      .mockResolvedValueOnce(createMockResponse(true, 200, mockProducts));

    const { result } = renderHook(() => useProducts());

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    expect(result.current.error).toContain('503');

    act(() => {
      result.current.retry();
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(fetchSpy).toHaveBeenCalledTimes(2);
    expect(result.current.error).toBeNull();
    expect(result.current.products).toEqual(mockProducts);
  });
});

describe('useProducts — retry cancellation', () => {
  it('aborts an in-flight request when retry is triggered early', async () => {
    let firstSignal: AbortSignal | undefined;

    fetchSpy
      .mockImplementationOnce((_input, init) => {
        firstSignal = init?.signal ?? undefined;
        return new Promise<Response>(() => {});
      })
      .mockResolvedValueOnce(createMockResponse(true, 200, mockProducts));

    const { result } = renderHook(() => useProducts());

    expect(firstSignal?.aborted).toBe(false);

    act(() => {
      result.current.retry();
    });

    expect(firstSignal?.aborted).toBe(true);

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    expect(result.current.products).toEqual(mockProducts);
  });
});

describe('useProducts — cleanup', () => {
  it('aborts the in-flight request on unmount and ignores abort rejection', async () => {
    let capturedSignal: AbortSignal | undefined;
    let rejectFetch!: (reason?: unknown) => void;

    fetchSpy.mockImplementationOnce((_input, init) => {
      capturedSignal = init?.signal ?? undefined;
      return new Promise<Response>((_resolve, reject) => {
        rejectFetch = reject;
      });
    });

    const { unmount } = renderHook(() => useProducts());

    expect(capturedSignal).toBeDefined();
    expect(capturedSignal?.aborted).toBe(false);

    unmount();

    expect(capturedSignal?.aborted).toBe(true);

    rejectFetch(new DOMException('Aborted', 'AbortError'));
    await Promise.resolve();
  });
});
