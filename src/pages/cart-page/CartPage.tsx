import { useState } from 'react';
import { Link } from 'react-router';
import { CartItemRow } from '../../components/cart-item-row/CartItemRow';
import { CartSummary } from '../../components/cart-summary/CartSummary';
import { useCartStore } from '../../store/cartStore';
import './CartPage.css';

export function CartPage() {
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const [isCheckedOut, setIsCheckedOut] = useState(false);

  const handleCheckout = () => {
    clearCart();
    setIsCheckedOut(true);
  };

  return (
    <section aria-labelledby="cart-heading">
      <div className="cart-page-header">
        <h1 id="cart-heading" className="page-title">
          Shopping Cart
        </h1>
        {items.length > 0 && (
          <Link to="/" className="continue-shopping-link">
            ← Back to Catalog
          </Link>
        )}
      </div>

      {items.length === 0 ? (
        <div className="cart-empty-state">
          <p>
            {isCheckedOut
              ? 'Thank you for your order! Your cart has been cleared.'
              : 'Your cart is empty.'}
          </p>
          <Link to="/" className="back-to-catalog-link">
            Back to Catalog
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <ul className="cart-items-list" aria-label="Cart items">
            {items.map((item) => (
              <CartItemRow key={item.id} item={item} />
            ))}
          </ul>

          <CartSummary onCheckout={handleCheckout} />
        </div>
      )}
    </section>
  );
}
