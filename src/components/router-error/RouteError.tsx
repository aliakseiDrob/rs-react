import { Link, isRouteErrorResponse, useRouteError } from 'react-router';

export function RouteError() {
  const error = useRouteError();

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <section role="alert">
        <h2>Not found</h2>
        <p>The requested resource does not exist.</p>
        <Link to="/characters?page=1">Back to characters</Link>
      </section>
    );
  }

  return (
    <section role="alert">
      <h2>Something went wrong</h2>
      <p>Could not load characters. Please try again.</p>
      <Link to="/characters?page=1">Back to characters</Link>
    </section>
  );
}
