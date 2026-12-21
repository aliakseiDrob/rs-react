import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { RouteError } from './RouteError';

function CharactersStub() {
  const location = useLocation();
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
}

function renderWithRouteError(thrown: unknown, initialEntry = '/failing') {
  const router = createMemoryRouter(
    [
      {
        path: '/failing',
        loader: () => {
          throw thrown;
        },
        element: <div />,
        errorElement: <RouteError />,
      },
      {
        path: '/characters',
        element: <CharactersStub />,
      },
    ],
    { initialEntries: [initialEntry] },
  );

  render(<RouterProvider router={router} />);

  return {
    user: userEvent.setup(),
    getLocation: () => screen.getByTestId('location').textContent,
  };
}

describe('RouteError', () => {
  afterEach(cleanup);

  it('renders 404 alert when loader throws a 404 Response', async () => {
    renderWithRouteError(new Response('Not found', { status: 404 }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Not found' })).toBeInTheDocument();
    expect(screen.getByText('The requested resource does not exist.')).toBeInTheDocument();
  });

  it('renders fallback alert for non-404 Response errors', async () => {
    renderWithRouteError(new Response('Server error', { status: 500 }));

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Something went wrong' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Could not load characters. Please try again.')).toBeInTheDocument();
  });

  it('renders fallback alert for regular Error instances', async () => {
    renderWithRouteError(new Error('Network failure'));

    expect(
      await screen.findByRole('heading', {
        level: 2,
        name: 'Something went wrong',
      }),
    ).toBeInTheDocument();
  });

  it('links and navigates back to /characters?page=1', async () => {
    const { user, getLocation } = renderWithRouteError(new Response('Not found', { status: 404 }));
    const backLink = await screen.findByRole('link', {
      name: 'Back to characters',
    });

    expect(backLink).toHaveAttribute('href', '/characters?page=1');
    await user.click(backLink);
    expect(getLocation()).toBe('/characters?page=1');
  });
});
