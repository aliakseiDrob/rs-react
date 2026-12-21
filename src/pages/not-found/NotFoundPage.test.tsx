import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { afterEach, describe, expect, it } from 'vitest';
import { NotFoundPage } from './NotFoundPage';

function LocationDisplay() {
  const location = useLocation();
  return <output data-testid="location">{`${location.pathname}${location.search}`}</output>;
}

function renderNotFoundPage(initialEntry = '/unknown-route') {
  const router = createMemoryRouter(
    [
      {
        path: '*',
        element: (
          <>
            <NotFoundPage />
            <LocationDisplay />
          </>
        ),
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

describe('NotFoundPage', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders heading, description, and decorative 404 code', () => {
    renderNotFoundPage();

    expect(screen.getByText('404')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByRole('heading', { level: 1, name: 'Page not found' })).toBeInTheDocument();
    expect(
      screen.getByText('The page you are looking for does not exist or has been moved.'),
    ).toBeInTheDocument();
  });

  it('links and navigates back to /characters?page=1', async () => {
    const { user, getLocation } = renderNotFoundPage('/missing/path');
    const backLink = screen.getByRole('link', { name: 'Back to characters' });

    expect(backLink).toHaveAttribute('href', '/characters?page=1');

    await user.click(backLink);

    expect(getLocation()).toBe('/characters?page=1');
  });
});
