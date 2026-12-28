import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useCartStore } from '../../store/cartStore';
import type { CartItem } from '../../types/index';
import { CartSummary } from './CartSummary';

const sampleItems: CartItem[] = [
  {
    id: 1,
    title: 'Canvas Backpack',
    price: 50,
    image: 'https://fakestoreapi.com',
    quantity: 2,
  },
  {
    id: 2,
    title: 'Cotton T-Shirt',
    price: 25.5,
    image: 'https://fakestoreapi.com',
    quantity: 1,
  },
];

beforeEach(() => {
  useCartStore.setState({ items: sampleItems.map((item) => ({ ...item })) });
});

describe('CartSummary — rendering totals', () => {
  it('displays derived total item count and formatted subtotal', () => {
    render(<CartSummary onCheckout={vi.fn()} />);

    expect(screen.getByRole('region', { name: /cart summary/iu })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /order summary/iu })).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('$125.50')).toBeInTheDocument();
  });
});

describe('CartSummary — actions', () => {
  it('calls onCheckout when Buy button is clicked', async () => {
    const user = userEvent.setup();
    const handleCheckout = vi.fn();

    render(<CartSummary onCheckout={handleCheckout} />);

    await user.click(screen.getByRole('button', { name: /buy/iu }));

    expect(handleCheckout).toHaveBeenCalledTimes(1);
  });

  it('clears all items in the store when Clear Cart button is clicked', async () => {
    const user = userEvent.setup();

    render(<CartSummary onCheckout={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: /clear cart/iu }));

    expect(useCartStore.getState().items).toEqual([]);
    expect(screen.getByText('0')).toBeInTheDocument();
    expect(screen.getByText('$0.00')).toBeInTheDocument();
  });
});
