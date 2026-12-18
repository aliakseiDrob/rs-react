import { Link } from 'react-router';

export function AboutPage() {
  return (
    <div>
      <h1>About page</h1>
      <Link to="/characters?page=1">Back to characters</Link>
    </div>
  );
}
