import type { LoaderFunctionArgs } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Character, CharacterResponse } from '../types/types';
import { characterLoader, charactersLoader } from './loaders';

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
  info: { count: 1, pages: 1, next: null, prev: null },
  results: [mockRick],
};

function makeArgs(url: string, params: Record<string, string> = {}): LoaderFunctionArgs {
  return {
    request: new Request(url),
    params,
    context: {},
    unstable_pattern: '',
  } as unknown as LoaderFunctionArgs;
}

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
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  return fetchMock;
}

async function catchThrown(promise: Promise<unknown>): Promise<Response> {
  try {
    await promise;
  } catch (error) {
    if (error instanceof Response) {
      return error;
    }
    throw error;
  }
  throw new Error('Expected loader to throw a Response');
}

describe('charactersLoader normalization redirects', () => {
  it.each([
    ['http://localhost/characters', '/characters?page=1'],
    ['http://localhost/characters?page=01', '/characters?page=1'],
    ['http://localhost/characters?page=abc&search=rick', '/characters?page=1&search=rick'],
    ['http://localhost/characters?page=1&search=%20%20', '/characters?page=1'],
    ['http://localhost/characters?page=1&search=', '/characters?page=1'],
    ['http://localhost/characters/5', '/characters/5?page=1'],
  ])('redirects %s to %s', async (input, expectedLocation) => {
    const res = await catchThrown(charactersLoader(makeArgs(input)));

    expect(res.status).toBe(302);
    expect(res.headers.get('Location')).toBe(expectedLocation);
  });
});

describe('charactersLoader data and 404 handling', () => {
  const fetchMock = setupFetchMock();

  it('returns loaded list, page, and search for a normalized URL', async () => {
    fetchMock.mockResolvedValue(mockJson(mockList));

    const result = await charactersLoader(
      makeArgs('http://localhost/characters?page=1&search=Rick'),
    );

    expect(result).toEqual({ data: mockList, page: 1, search: 'Rick' });
  });

  it('returns an empty list on API 404 when page is 1', async () => {
    fetchMock.mockResolvedValue(mockJson({ error: 'There is nothing here' }, 404));

    const result = await charactersLoader(
      makeArgs('http://localhost/characters?page=1&search=missing'),
    );

    expect(result).toEqual({
      data: {
        info: { count: 0, pages: 0, next: null, prev: null },
        results: [],
      },
      page: 1,
      search: 'missing',
    });
  });

  it('redirects to page=1 on API 404 when page > 1', async () => {
    fetchMock.mockResolvedValue(mockJson({ error: 'There is nothing here' }, 404));

    const res = await catchThrown(
      charactersLoader(makeArgs('http://localhost/characters?page=99&search=Rick')),
    );

    expect(res.status).toBe(302);
    expect(res.headers.get('Location')).toBe('/characters?page=1&search=Rick');
  });

  it('rethrows non-404 API errors', async () => {
    fetchMock.mockResolvedValue(mockJson({ error: 'Server error' }, 500));

    await expect(
      charactersLoader(makeArgs('http://localhost/characters?page=1')),
    ).rejects.toThrow();
  });
});

describe('characterLoader', () => {
  const fetchMock = setupFetchMock();

  it('returns character data for a valid id', async () => {
    fetchMock.mockResolvedValue(mockJson(mockRick));

    const result = await characterLoader(
      makeArgs('http://localhost/characters/1?page=1', { id: '1' }),
    );

    expect(result).toEqual(mockRick);
  });

  it('throws a 404 Response when id is invalid without calling fetch', async () => {
    const res = await catchThrown(
      characterLoader(makeArgs('http://localhost/characters/abc?page=1', { id: 'abc' })),
    );

    expect(res.status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('throws a 404 Response when the API returns 404', async () => {
    fetchMock.mockResolvedValue(mockJson({ error: 'Character not found' }, 404));

    const res = await catchThrown(
      characterLoader(makeArgs('http://localhost/characters/9999?page=1', { id: '9999' })),
    );

    expect(res.status).toBe(404);
  });

  it('rethrows non-404 API errors', async () => {
    fetchMock.mockResolvedValue(mockJson({ error: 'Server error' }, 500));

    await expect(
      characterLoader(makeArgs('http://localhost/characters/1?page=1', { id: '1' })),
    ).rejects.toThrow();
  });
});
