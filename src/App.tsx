import { Route, Routes } from 'react-router';
import { Layout } from './components/main-layout/Layout';
import { CatalogPage } from './pages/catalog-page/CatalogPage';
import { CartPage } from './pages/cart-page/CartPage';
import { ThemeProvider } from './context/ThemeContext';

export function App() {
  return (
    <ThemeProvider>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<CatalogPage />} />
          <Route path="cart" element={<CartPage />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
}

export default App;
