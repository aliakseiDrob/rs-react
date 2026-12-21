import {
  Link,
  isRouteErrorResponse,
  useLocation,
  useRevalidator,
  useRouteError,
} from 'react-router';

export function RouteError() {
  const error = useRouteError();
  const { search } = useLocation();
  const revalidator = useRevalidator();
  const backHref = `/characters${search || '?page=1'}`;

  if (isRouteErrorResponse(error) && error.status === 404) {
    return (
      <section role="alert">
        <h2>Not found</h2>
        <p>The requested resource does not exist.</p>
        <Link to={backHref}>Back to characters</Link>
      </section>
    );
  }

  return (
    <section role="alert">
      <h2>Something went wrong</h2>
      <p>Could not load the requested data. Please try again.</p>
      <button type="button" onClick={() => revalidator.revalidate()}>
        Try again
      </button>
      <Link to={backHref}>Back to characters</Link>
    </section>
  );
}
