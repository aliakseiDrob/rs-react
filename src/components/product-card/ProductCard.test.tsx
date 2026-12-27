import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore } from '../../store/cartStore';
import type { Product } from '../../types/index';
import { ProductCard } from './ProductCard';

const productA: Product = {
  id: 1,
  title: 'Canvas Backpack',
  price: 59.99,
  description: 'Durable everyday backpack.',
  category: 'bags',
  image: 'https://fakestoreapi.com',
  rating: { rate: 4.5, count: 80 },
};

const productB: Product = {
  id: 2,
  title: 'Cotton T-Shirt',
  price: 19.5,
  description: 'Soft organic cotton tee.',
  category: 'clothing',
  image: 'https://fakestoreapi.com',
  rating: { rate: 4.2, count: 45 },
};

beforeEach(() => {
  useCartStore.setState({ items: [] });
});

describe('ProductCard — rendering and add to cart', () => {
  it('renders product details and Add to Cart button initially', () => {
    render(<ProductCard product={productA} />);

    expect(screen.getByRole('heading', { name: /canvas backpack/iu })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: /canvas backpack/iu })).toHaveAttribute(
      'src',
      productA.image,
    );
    expect(screen.getByText('$59.99')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: /add canvas backpack to cart/iu }),
    ).toBeInTheDocument();
  });

  it('switches to quantity controls when Add to Cart is clicked', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={productA} />);

    await user.click(screen.getByRole('button', { name: /add canvas backpack to cart/iu }));

    expect(
      screen.queryByRole('button', { name: /add canvas backpack to cart/iu }),
    ).not.toBeInTheDocument();
    expect(screen.getByText('1')).toBeInTheDocument();
  });
});

describe('ProductCard — quantity updates and isolation', () => {
  it('increments and decrements quantity, removing item when decremented to 0', async () => {
    const user = userEvent.setup();
    render(<ProductCard product={productA} />);

    await user.click(screen.getByRole('button', { name: /add canvas backpack to cart/iu }));
    await user.click(
      screen.getByRole('button', { name: /increase quantity of canvas backpack/iu }),
    );
    expect(screen.getByText('2')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /decrease quantity of canvas backpack/iu }),
    );
    expect(screen.getByText('1')).toBeInTheDocument();

    await user.click(
      screen.getByRole('button', { name: /decrease quantity of canvas backpack/iu }),
    );
    expect(
      screen.getByRole('button', { name: /add canvas backpack to cart/iu }),
    ).toBeInTheDocument();
  });

  it('keeps other product cards unaffected when updating one product', async () => {
    const user = userEvent.setup();
    render(
      <>
        <ProductCard product={productA} />
        <ProductCard product={productB} />
      </>,
    );

    await user.click(screen.getByRole('button', { name: /add canvas backpack to cart/iu }));

    expect(
      screen.getByRole('button', { name: /add cotton t-shirt to cart/iu }),
    ).toBeInTheDocument();
  });
});
