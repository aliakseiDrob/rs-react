import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../../store/cartStore';
import type { CartItem, Product } from '../../types/index';
import { CartItemRow } from './CartItemRow';

const mockProduct: Product = {
  id: 1,
  title: 'Canvas Backpack',
  price: 45.5,
  description: 'Durable everyday backpack.',
  category: 'bags',
  image: 'https://fakestoreapi.com',
  rating: { rate: 4.5, count: 80 },
};

const mockCartItem: CartItem = {
  id: mockProduct.id,
  title: mockProduct.title,
  price: mockProduct.price,
  image: mockProduct.image,
  quantity: 2,
};

function renderRow(item: CartItem = mockCartItem) {
  return render(
    <ul>
      <CartItemRow item={item} />
    </ul>,
  );
}

beforeEach(() => {
  useCartStore.setState({ items: [{ ...mockCartItem }] });
});

describe('CartItemRow — rendering', () => {
  it('renders item image, title, unit price, quantity, and line total', () => {
    renderRow();

    expect(screen.getByRole('heading', { name: /canvas backpack/iu })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /canvas backpack/iu })).toHaveAttribute(
      'src',
      mockCartItem.image,
    );
    expect(screen.getByText('$45.50 each')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('$91.00')).toBeInTheDocument();
  });
});

describe('CartItemRow — store actions', () => {
  it('calls updateQuantity when + or − buttons are clicked', async () => {
    const user = userEvent.setup();
    renderRow();

    await user.click(
      screen.getByRole('button', {
        name: /increase quantity of canvas backpack/iu,
      }),
    );
    expect(useCartStore.getState().items[0].quantity).toBe(3);

    await user.click(
      screen.getByRole('button', {
        name: /decrease quantity of canvas backpack/iu,
      }),
    );
    expect(useCartStore.getState().items[0].quantity).toBe(1);
  });

  it('removes item from store when Remove button is clicked', async () => {
    const user = userEvent.setup();
    renderRow();

    await user.click(
      screen.getByRole('button', {
        name: /remove canvas backpack from cart/iu,
      }),
    );
    expect(useCartStore.getState().items).toEqual([]);
  });
});
