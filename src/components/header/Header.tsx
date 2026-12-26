import { NavLink } from 'react-router';
import { selectSubtotal, selectTotalItems, useCartStore } from '../../store/cartStore';

export function Header() {
  const totalItems = useCartStore(selectTotalItems);
  const subtotal = useCartStore(selectSubtotal);

  return (
    <header className="app-header">
      <div className="header-inner">
        <nav aria-label="Main navigation" className="main-nav">
          <NavLink to="/" end className="nav-link">
            Catalog
          </NavLink>
        </nav>

        <div className="header-actions">
          <div className="theme-toggle-slot" data-testid="theme-slot" />

          <NavLink
            to="/cart"
            className="cart-badge-link"
            aria-label={`Cart summary: ${totalItems} items, $${subtotal.toFixed(2)}`}
          >
            Cart ({totalItems}) · ${subtotal.toFixed(2)}
          </NavLink>
        </div>
      </div>
    </header>
  );
}
