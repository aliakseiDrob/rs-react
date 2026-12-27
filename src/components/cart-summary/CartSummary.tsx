import { selectSubtotal, selectTotalItems, useCartStore } from '../../store/cartStore';
import './CartSummary.css';

export interface CartSummaryProps {
  onCheckout: () => void;
}

export function CartSummary({ onCheckout }: CartSummaryProps) {
  const totalItems = useCartStore(selectTotalItems);
  const subtotal = useCartStore(selectSubtotal);
  const clearCart = useCartStore((state) => state.clearCart);

  return (
    <section className="cart-summary" aria-label="Cart summary">
      <h2 className="cart-summary-title">Order Summary</h2>

      <div className="cart-summary-row">
        <span>Items</span>
        <span>{totalItems}</span>
      </div>

      <div className="cart-summary-total">
        <span>Subtotal</span>
        <span>${subtotal.toFixed(2)}</span>
      </div>

      <div className="cart-summary-actions">
        <button type="button" className="checkout-btn" onClick={onCheckout}>
          Buy
        </button>
        <button type="button" className="clear-cart-btn" onClick={clearCart}>
          Clear Cart
        </button>
      </div>
    </section>
  );
}
