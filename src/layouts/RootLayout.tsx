import { Link, NavLink, Outlet } from 'react-router';
import logo from '../assets/logo.svg';
import './RootLayout.css';

export function RootLayout() {
  return (
    <div className="layout">
      <header className="layout-header">
        <Link className="layout-logo-link" to="/" aria-label="Home">
          <img className="layout-logo" src={logo} alt="Logo" />
        </Link>
        <NavLink className="layout-nav-link" to="/about">
          About
        </NavLink>
      </header>
      <main className="layout-main">
        <Outlet />
      </main>
      <footer className="layout-footer">
        <h2 className="layout-footer-title">Footer</h2>
      </footer>
    </div>
  );
}
