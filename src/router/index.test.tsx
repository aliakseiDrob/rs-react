import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Character, CharacterResponse } from '../types/types';
import { routes } from './index';

const BASE_API = 'https://rickandmortyapi.com/api';
const BASE_URL = `${BASE_API}/character`;

const mockRick: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'Earth (C-137)', url: `${BASE_API}/location/1` },
  location: { name: 'Citadel of Ricks', url: `${BASE_API}/location/3` },
  image: `${BASE_API}/character/avatar/1.jpeg`,
  episode: [`${BASE_API}/episode/1`],
  url: `${BASE_URL}/1`,
  created: '2017-11-04T18:48:46.250Z',
};

const mockList: CharacterResponse = {
  info: { count: 40, pages: 2, next: `${BASE_URL}?page=2`, prev: null },
  results: [mockRick],
};

function mockJson(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Response;
}

function setupFetchMock() {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubGlobal('fetch', fetchMock);
    fetchMock.mockImplementation((input) => {
      const url = String(input);
      return Promise.resolve(url === `${BASE_URL}/1` ? mockJson(mockRick) : mockJson(mockList));
    });
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  return fetchMock;
}

describe('router index redirect', () => {
  setupFetchMock();

  it('redirects / to /characters?page=1 via the index route loader', async () => {
    const memoryRouter = createMemoryRouter(routes, { initialEntries: ['/'] });
    render(<RouterProvider router={memoryRouter} />);

    expect(await screen.findByText('Rick Sanchez')).toBeInTheDocument();
    expect(memoryRouter.state.location.pathname).toBe('/characters');
    expect(memoryRouter.state.location.search).toBe('?page=1');
  });
});

describe('router revalidation', () => {
  const fetchMock = setupFetchMock();

  it('does not refetch the list when opening a detail with unchanged query', async () => {
    const user = userEvent.setup();
    const memoryRouter = createMemoryRouter(routes, {
      initialEntries: ['/characters?page=1'],
    });
    render(<RouterProvider router={memoryRouter} />);

    const cardLink = await screen.findByRole('link', { name: /Rick Sanchez/u });
    await user.click(cardLink);

    expect(await screen.findByRole('complementary', { name: 'Rick Sanchez' })).toBeInTheDocument();
    const requestedUrls = fetchMock.mock.calls.map(([url]) => String(url));
    expect(requestedUrls).toEqual([`${BASE_URL}?page=1`, `${BASE_URL}/1`]);
  });

  it('revalidates the list when query params change', async () => {
    const user = userEvent.setup();
    const memoryRouter = createMemoryRouter(routes, {
      initialEntries: ['/characters?page=1'],
    });
    render(<RouterProvider router={memoryRouter} />);

    const pageTwoLink = await screen.findByRole('link', { name: '2' });
    await user.click(pageTwoLink);

    await vi.waitFor(() => {
      const requestedUrls = fetchMock.mock.calls.map(([url]) => String(url));
      expect(requestedUrls).toEqual([`${BASE_URL}?page=1`, `${BASE_URL}?page=2`]);
    });
  });
});
