import { Outlet } from 'react-router';
import { Header } from '../header/Header';
import './Layout.css';

export function Layout() {
  return (
    <div className="app-shell">
      <Header />
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
