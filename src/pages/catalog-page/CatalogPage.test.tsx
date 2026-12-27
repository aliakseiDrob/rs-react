import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockInstance } from 'vitest';
import { useCartStore } from '../../store/cartStore';
import type { Product } from '../../types/index';
import { CatalogPage } from './CatalogPage';

const mockProducts: Product[] = [
  {
    id: 1,
    title: 'Canvas Backpack',
    price: 59.99,
    description: 'Durable everyday backpack.',
    category: 'bags',
    image: 'https://fakestoreapi.com',
    rating: { rate: 4.5, count: 80 },
  },
  {
    id: 2,
    title: 'Cotton T-Shirt',
    price: 19.5,
    description: 'Soft organic cotton tee.',
    category: 'clothing',
    image: 'https://fakestoreapi.com',
    rating: { rate: 4.2, count: 45 },
  },
];

let fetchSpy: MockInstance<typeof globalThis.fetch>;

beforeEach(() => {
  useCartStore.setState({ items: [] });
  fetchSpy = vi.spyOn(globalThis, 'fetch');
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('CatalogPage — loading and product grid', () => {
  it('shows loading state first and renders product cards once loaded', async () => {
    fetchSpy.mockResolvedValueOnce({
      ok: true,
      status: 200,
      json: () => Promise.resolve(mockProducts),
    } as Response);

    render(<CatalogPage />);

    expect(screen.getByText(/loading products/iu)).toBeInTheDocument();

    expect(await screen.findByRole('heading', { name: /canvas backpack/iu })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /cotton t-shirt/iu })).toBeInTheDocument();
  });
});

describe('CatalogPage — error and retry', () => {
  it('shows error banner on failure and reloads products when Retry is clicked', async () => {
    const user = userEvent.setup();
    fetchSpy
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: () => Promise.resolve({}),
      } as Response)
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: () => Promise.resolve(mockProducts),
      } as Response);

    render(<CatalogPage />);

    expect(await screen.findByRole('alert')).toHaveTextContent(/500/iu);

    await user.click(screen.getByRole('button', { name: /retry/iu }));

    expect(await screen.findByRole('heading', { name: /canvas backpack/iu })).toBeInTheDocument();
  });
});
