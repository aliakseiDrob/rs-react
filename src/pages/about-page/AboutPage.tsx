import { Link } from 'react-router';
import './AboutPage.css';

const RS_SCHOOL_REACT_URL = 'https://rs.school/courses/reactjs';

export function AboutPage() {
  return (
    <div className="about-page">
      <h1 className="about-title">About</h1>
      <p className="about-description">
        Browse characters from the Rick and Morty universe, search by name, and open any card to
        view details.
      </p>

      <section className="about-section" aria-labelledby="about-author-heading">
        <h2 id="about-author-heading" className="about-subtitle">
          Author
        </h2>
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
      </section>

      <p className="about-course">
        Created as part of the{' '}
        <a
          className="about-external-link"
          href={RS_SCHOOL_REACT_URL}
          target="_blank"
          rel="noreferrer"
        >
          RS School React course
        </a>
        .
      </p>

      <Link className="about-back-link" to="/characters?page=1">
        Back to characters
      </Link>
    </div>
  );
}
