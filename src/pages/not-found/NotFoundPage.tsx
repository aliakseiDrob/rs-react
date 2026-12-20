import { Link } from 'react-router';
import './NotFoundPage.css';

export function NotFoundPage() {
  return (
    <div className="not-found-page">
      <p className="not-found-code" aria-hidden="true">
        404
      </p>
      <h1 className="not-found-title">Page not found</h1>
      <p className="not-found-description">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link className="not-found-back-link" to="/characters?page=1">
        Back to characters
      </Link>
    </div>
  );
}
