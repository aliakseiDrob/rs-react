import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../../store/cartStore';
import type { Product } from '../../types/index';
import { CartPage } from './CartPage';

const productA: Product = {
  id: 1,
  title: 'Canvas Backpack',
  price: 50,
  description: 'Durable everyday backpack.',
  category: 'bags',
  image: 'https://fakestoreapi.com',
  rating: { rate: 4.5, count: 80 },
};

const productB: Product = {
  id: 2,
  title: 'Cotton T-Shirt',
  price: 20,
  description: 'Soft organic cotton tee.',
  category: 'clothing',
  image: 'https://fakestoreapi.com',
  rating: { rate: 4.2, count: 45 },
};

function renderCartPage() {
  return render(
    <MemoryRouter>
      <CartPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  useCartStore.setState({ items: [] });
});

describe('CartPage — empty state and item rendering', () => {
  it('renders empty cart message and link to catalog when cart is empty', () => {
    renderCartPage();

    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to catalog/iu })).toHaveAttribute('href', '/');
  });

  it('renders cart items, line totals, and order summary when populated', () => {
    useCartStore.getState().addItem(productA);
    useCartStore.getState().addItem(productA);
    useCartStore.getState().addItem(productB);

    renderCartPage();

    expect(screen.getByRole('heading', { name: /canvas backpack/iu })).toBeInTheDocument();
    expect(screen.getByText('$100.00')).toBeInTheDocument();
    expect(screen.getByText('$20.00')).toBeInTheDocument();
    expect(screen.getByText('$120.00')).toBeInTheDocument();
  });
});

describe('CartPage — quantity changes and item removal', () => {
  it('updates item quantity and removes item via Remove button', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(productA);
    useCartStore.getState().addItem(productB);

    renderCartPage();

    await user.click(
      screen.getByRole('button', {
        name: /increase quantity of canvas backpack/iu,
      }),
    );
    expect(screen.getByText('$100.00')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', {
        name: /decrease quantity of canvas backpack/iu,
      }),
    );
    expect(screen.getAllByText('$50.00').length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole('button', { name: /remove cotton t-shirt from cart/iu }));
    expect(screen.queryByRole('heading', { name: /cotton t-shirt/iu })).not.toBeInTheDocument();
  });
});

describe('CartPage — clear cart and checkout', () => {
  it('clears all items when Clear Cart is clicked', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(productA);

    renderCartPage();

    await user.click(screen.getByRole('button', { name: /clear cart/iu }));

    expect(screen.getByText(/your cart is empty/iu)).toBeInTheDocument();
  });

  it('clears cart and shows order confirmation when Checkout is clicked', async () => {
    const user = userEvent.setup();
    useCartStore.getState().addItem(productA);

    renderCartPage();

    await user.click(screen.getByRole('button', { name: /buy/iu }));

    expect(useCartStore.getState().items).toEqual([]);
    expect(screen.getByText(/thank you for your order/iu)).toBeInTheDocument();
  });
});
