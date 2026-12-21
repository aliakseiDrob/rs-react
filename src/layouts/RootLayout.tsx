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
        <p className="about-author">
          Built by{'  '}
          <a
            className="about-external-link"
            href="https://github.com/aliakseiDrob"
            target="_blank"
            rel="noreferrer"
          >
            <strong>aliakseiDrob</strong>
          </a>
        </p>
        <p>2026</p>
      </footer>
    </div>
  );
}
