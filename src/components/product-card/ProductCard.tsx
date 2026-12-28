import { selectItemQuantity, useCartStore } from '../../store/cartStore';
import type { Product } from '../../types/index';
import './ProductCard.css';

export interface ProductCardProps {
  product: Product;
}

interface ProductCartControlsProps {
  product: Product;
  quantity: number;
}

function ProductCartControls({ product, quantity }: ProductCartControlsProps) {
  const addItem = useCartStore((state) => state.addItem);
  const updateQuantity = useCartStore((state) => state.updateQuantity);

  if (quantity === 0) {
    return (
      <button
        type="button"
        className="add-to-cart-btn"
        aria-label={`Add ${product.title} to cart`}
        onClick={() => addItem(product)}
      >
        Add to Cart
      </button>
    );
  }

  return (
    <fieldset className="quantity-controls" aria-label={`Quantity controls for ${product.title}`}>
      <button
        type="button"
        className="qty-btn"
        aria-label={`Decrease quantity of ${product.title}`}
        onClick={() => updateQuantity(product.id, quantity - 1)}
      >
        −
      </button>
      <span className="qty-value" aria-live="polite">
        {quantity}
      </span>
      <button
        type="button"
        className="qty-btn"
        aria-label={`Increase quantity of ${product.title}`}
        onClick={() => updateQuantity(product.id, quantity + 1)}
      >
        +
      </button>
    </fieldset>
  );
}

export function ProductCard({ product }: ProductCardProps) {
  const quantity = useCartStore(selectItemQuantity(product.id));

  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.title} className="product-image" loading="lazy" />
      </div>

      <div className="product-body">
        <span className="product-category">{product.category}</span>
        <h2 className="product-title">{product.title}</h2>
        <div className="product-meta">
          <span className="product-price">${product.price.toFixed(2)}</span>
          <span className="product-rating">
            ★ {product.rating.rate.toFixed(1)} ({product.rating.count})
          </span>
        </div>

        <div className="product-actions">
          <ProductCartControls product={product} quantity={quantity} />
        </div>
      </div>
    </article>
  );
}
