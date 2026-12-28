import { ProductCard } from '../../components/product-card/ProductCard';
import { useProducts } from '../../hooks/useProducts';
import './CatalogPage.css';

export function CatalogPage() {
  const { products, isLoading, error, retry } = useProducts();

  return (
    <section aria-labelledby="catalog-heading">
      <h1 id="catalog-heading" className="page-title">
        Catalog
      </h1>

      {isLoading && <output className="status-message">Loading products...</output>}

      {error && (
        <div className="error-banner" role="alert">
          <p>{error}</p>
          <button type="button" className="retry-btn" onClick={retry}>
            Retry
          </button>
        </div>
      )}

      {!isLoading && !error && (
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
