import { selectLineTotal, useCartStore } from '../../store/cartStore';
import type { CartItem } from '../../types/index';
import './CartItemRow.css';

export interface CartItemRowProps {
  item: CartItem;
}

function CartItemControls({ item }: CartItemRowProps) {
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);
  const lineTotal = selectLineTotal(item);

  return (
    <div className="cart-item-controls">
      <fieldset className="cart-qty-group" aria-label={`Quantity controls for ${item.title}`}>
        <button
          type="button"
          className="cart-qty-btn"
          aria-label={`Decrease quantity of ${item.title}`}
          onClick={() => updateQuantity(item.id, item.quantity - 1)}
        >
          −
        </button>
        <span className="cart-qty-value" aria-live="polite">
          {item.quantity}
        </span>
        <button
          type="button"
          className="cart-qty-btn"
          aria-label={`Increase quantity of ${item.title}`}
          onClick={() => updateQuantity(item.id, item.quantity + 1)}
        >
          +
        </button>
      </fieldset>

      <span className="cart-line-total">${lineTotal.toFixed(2)}</span>

      <button
        type="button"
        className="cart-remove-btn"
        aria-label={`Remove ${item.title} from cart`}
        onClick={() => removeItem(item.id)}
      >
        Remove
      </button>
    </div>
  );
}

export function CartItemRow({ item }: CartItemRowProps) {
  return (
    <li className="cart-item-row">
      <div className="cart-item-image-wrap">
        <img src={item.image} alt={item.title} className="cart-item-image" loading="lazy" />
      </div>

      <div className="cart-item-info">
        <h2 className="cart-item-title">{item.title}</h2>
        <p className="cart-item-unit-price">${item.price.toFixed(2)} each</p>
      </div>

      <CartItemControls item={item} />
    </li>
  );
}
