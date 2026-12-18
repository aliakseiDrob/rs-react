import { Link } from 'react-router';

export function NotFoundPage() {
  return (
    <div>
      <h1>Not Found Page</h1>
      <Link to="/characters?page=1">Back to characters</Link>
    </div>
  );
}
