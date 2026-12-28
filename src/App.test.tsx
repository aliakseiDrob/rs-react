import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { useCartStore } from './store/cartStore';

beforeEach(() => {
  delete document.documentElement.dataset.theme;
  useCartStore.setState({ items: [] });
  vi.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    status: 200,
    json: () => Promise.resolve([]),
  } as Response);
});

afterEach(() => {
  delete document.documentElement.dataset.theme;
  vi.restoreAllMocks();
});

describe('App routing and layout', () => {
  it('renders header navigation, cart summary, and catalog page on /', async () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /rsshop/iu })).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /cart summary: 0 items, \$0\.00/iu }),
    ).toBeInTheDocument();
    expect(await screen.findByRole('heading', { name: /catalog/iu })).toBeInTheDocument();
  });

  it('renders cart page inside layout on /cart', () => {
    render(
      <MemoryRouter initialEntries={['/cart']}>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: /rsshop/iu })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /shopping cart/iu })).toBeInTheDocument();
  });
});
