import { NavLink, Outlet } from 'react-router';

export function RootLayout() {
  return (
    <div>
      <header>
        <span>Logo</span>
        <NavLink to="/about">About</NavLink>
      </header>
      <main>
        <Outlet />
      </main>
      <footer>
        <h2>Footer</h2>
      </footer>
    </div>
  );
}
