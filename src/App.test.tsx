import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import type { CharacterResponse } from './types/types';

const BASE_API = 'https://rickandmortyapi.com';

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
        url: `${BASE_API}/location/1`,
      },
      location: {
        name: 'Citadel of Ricks',
        url: `${BASE_API}/location/3`,
      },
      image: `${BASE_API}/character/avatar/1.jpeg`,
      episode: [`${BASE_API}/episode/1`],
      url: `${BASE_API}/character/1`,
      created: '2017-11-04T18:48:46.250Z',
    },
  ],
};

function createJsonResponse(body: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Response;
}

describe('App', () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    window.history.replaceState(null, '', '/characters?page=1');
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it('mounts the router and renders loaded characters', async () => {
    fetchMock.mockResolvedValue(createJsonResponse(mockListResponse));

    render(<App />);

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Character Catalog',
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('Rick Sanchez')).toBeInTheDocument();
  });
});
