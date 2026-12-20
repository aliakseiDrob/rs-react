import { Link } from 'react-router';
import './AboutPage.css';

export function AboutPage() {
  return (
    <div className="about-page">
      <h1 className="about-title">About page</h1>
      <p className="about-description">
        Browse characters from the Rick and Morty universe, search by name, and open any card to
        view details.
      </p>
      <Link className="about-back-link" to="/characters?page=1">
        Back to characters
      </Link>
    </div>
  );
}
