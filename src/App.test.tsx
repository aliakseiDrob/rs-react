import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from './router';
import type { CharacterResponse } from './types/types';

const mockListResponse: CharacterResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [
    {
      id: 1,
      name: 'Rick Sanchez',
      status: 'Alive',
      species: 'Human',
      type: '',
      gender: 'Male',
      origin: {
        name: 'Earth (C-137)',
        url: 'https://rickandmortyapi.com',
      },
      location: {
        name: 'Citadel of Ricks',
        url: 'https://rickandmortyapi.com',
      },
      image: 'https://rickandmortyapi.com',
      episode: ['https://rickandmortyapi.com'],
      url: 'https://rickandmortyapi.com',
      created: '2017-11-04T18:48:46.250Z',
    },
  ],
};

function renderRoute(initialEntry = '/') {
  const memoryRouter = createMemoryRouter(routes, {
    initialEntries: [initialEntry],
  });
  render(<RouterProvider router={memoryRouter} />);
  return memoryRouter;
}

describe('App', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('redirects / to /characters?page=1 and renders loaded characters', async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      status: 200,
      json: vi.fn().mockResolvedValue(mockListResponse),
    } as unknown as Response);

    const memoryRouter = renderRoute('/');

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Character Catalog',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
    expect(memoryRouter.state.location.pathname).toBe('/characters');
    expect(memoryRouter.state.location.search).toBe('?page=1');
  });

  it('renders RouteError alert when fetching characters fails', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'));

    renderRoute('/characters?page=1');

    expect(await screen.findByRole('alert')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 2, name: 'Something went wrong' }),
    ).toBeInTheDocument();
  });
});
