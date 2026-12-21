import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RouteError } from './RouteError';

function CharactersStub() {
  const location = useLocation();
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
}

function renderWithRouteError(thrown: unknown, initialEntry = '/failing') {
  const loader = vi.fn(() => {
    throw thrown;
  });

  const router = createMemoryRouter(
    [
      {
        path: '/failing',
        loader,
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
    loader,
    user: userEvent.setup(),
    getLocation: () => screen.getByTestId('location').textContent,
  };
}

describe('RouteError alerts', () => {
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
    expect(
      screen.getByText('Could not load the requested data. Please try again.'),
    ).toBeInTheDocument();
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
});

describe('RouteError actions', () => {
  afterEach(cleanup);

  it('falls back to /characters?page=1 when search string is empty', async () => {
    const { user, getLocation } = renderWithRouteError(new Response('Not found', { status: 404 }));
    const backLink = await screen.findByRole('link', {
      name: 'Back to characters',
    });

    expect(backLink).toHaveAttribute('href', '/characters?page=1');
    await user.click(backLink);
    expect(getLocation()).toBe('/characters?page=1');
  });

  it('preserves page and search query parameters in the back link', async () => {
    const { user, getLocation } = renderWithRouteError(
      new Response('Not found', { status: 404 }),
      '/failing?page=2&search=rick',
    );
    const backLink = await screen.findByRole('link', {
      name: 'Back to characters',
    });

    expect(backLink).toHaveAttribute('href', '/characters?page=2&search=rick');
    await user.click(backLink);
    expect(getLocation()).toBe('/characters?page=2&search=rick');
  });

  it('revalidates the failing route when Try again is clicked', async () => {
    const { loader, user } = renderWithRouteError(new Error('Network failure'));
    const retryButton = await screen.findByRole('button', {
      name: 'Try again',
    });
    const callsBefore = loader.mock.calls.length;

    await user.click(retryButton);
    expect(loader.mock.calls.length).toBeGreaterThan(callsBefore);
  });
});
