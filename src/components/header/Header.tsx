import { NavLink } from 'react-router';
import { selectSubtotal, selectTotalItems, useCartStore } from '../../store/cartStore';
import { useTheme } from '../../context/ThemeContext';
import './Header.css';

export function Header() {
  const totalItems = useCartStore(selectTotalItems);
  const subtotal = useCartStore(selectSubtotal);
  const { theme, toggleTheme } = useTheme();

  const nextThemeLabel = theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme';

  return (
    <header className="app-header">
      <div className="header-inner">
        <NavLink to="/" end className="nav-link">
          RsShop
        </NavLink>

        <div className="header-actions">
          <button
            type="button"
            className="theme-toggle-btn"
            aria-label={nextThemeLabel}
            onClick={toggleTheme}
          >
            {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
          </button>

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
