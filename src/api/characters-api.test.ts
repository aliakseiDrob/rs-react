import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Character, CharacterResponse } from '../types/types';
import { isApiError } from './api-guards';
import { getCharacter, getCharacters } from './characters-api';
import { API_ERROR_MESSAGES } from './errors/constants';

const BASE_API = 'https://rickandmortyapi.com/api';
const BASE_URL = `${BASE_API}/character`;

const mockRick: Character = {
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
  url: `${BASE_URL}/1`,
  created: '2017-11-04T18:48:46.250Z',
};

const mockMorty: Character = {
  id: 2,
  name: 'Morty Smith',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: { name: 'unknown', url: '' },
  location: {
    name: 'Citadel of Ricks',
    url: `${BASE_API}/location/3`,
  },
  image: `${BASE_API}/character/avatar/2.jpeg`,
  episode: [`${BASE_API}/episode/1`],
  url: `${BASE_URL}/2`,
  created: '2017-11-04T18:50:21.651Z',
};

const mockCharacterResponse: CharacterResponse = {
  info: {
    count: 826,
    pages: 42,
    next: `${BASE_URL}?page=2`,
    prev: null,
  },
  results: [mockRick, mockMorty],
};

function createMockResponse(body: unknown, status = 200): Response {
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

describe('getCharacters requests', () => {
  const fetchMock = setupFetchMock();

  it('requests page=1 by default and returns parsed data', async () => {
    fetchMock.mockResolvedValue(createMockResponse(mockCharacterResponse));

    const result = await getCharacters();

    expect(fetchMock).toHaveBeenCalledWith(`${BASE_URL}?page=1`, {});
    expect(result).toEqual(mockCharacterResponse);
  });

  it('trims name, skips empty whitespace name, and forwards AbortSignal', async () => {
    const controller = new AbortController();
    fetchMock.mockResolvedValue(createMockResponse(mockCharacterResponse));

    await getCharacters({
      page: 2,
      name: '  Rick  ',
      signal: controller.signal,
    });
    expect(fetchMock).toHaveBeenLastCalledWith(`${BASE_URL}?page=2&name=Rick`, {
      signal: controller.signal,
    });

    await getCharacters({ page: 3, name: '   ' });
    expect(fetchMock).toHaveBeenLastCalledWith(`${BASE_URL}?page=3`, {});
  });
});

describe('getCharacters errors', () => {
  const fetchMock = setupFetchMock();

  it('rethrows AbortError unchanged when request is aborted', async () => {
    const abortError = new DOMException('The operation was aborted.', 'AbortError');
    fetchMock.mockRejectedValue(abortError);

    await expect(getCharacters()).rejects.toBe(abortError);
  });

  it('wraps network errors with cause', async () => {
    const cause = new TypeError('Failed to fetch');
    fetchMock.mockRejectedValue(cause);

    await expect(getCharacters()).rejects.toMatchObject({
      message: 'Network error while fetching characters',
      cause,
    });
  });

  it('throws ApiError on non-OK HTTP status', async () => {
    fetchMock.mockResolvedValue(createMockResponse({ error: 'There is nothing here' }, 404));

    try {
      await getCharacters({ name: 'nonexistent' });
      expect.unreachable('Expected getCharacters to throw');
    } catch (error) {
      expect(isApiError(error)).toBe(true);
      if (isApiError(error)) {
        expect(error.status).toBe(404);
        expect(error.message).toBe(API_ERROR_MESSAGES.fetchCharacters);
      }
    }
  });

  it('throws invalidResponseShape when response fails type guard', async () => {
    fetchMock.mockResolvedValue(createMockResponse({ info: {}, results: 'invalid' }));

    await expect(getCharacters()).rejects.toThrow(API_ERROR_MESSAGES.invalidResponseShape);
  });
});

describe('getCharacter requests', () => {
  const fetchMock = setupFetchMock();

  it('fetches a single character by id with optional signal', async () => {
    const controller = new AbortController();
    fetchMock.mockResolvedValue(createMockResponse(mockRick));

    const result = await getCharacter(1, controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(`${BASE_URL}/1`, {
      signal: controller.signal,
    });
    expect(result).toEqual(mockRick);
  });
});

describe('getCharacter errors', () => {
  const fetchMock = setupFetchMock();

  it('rethrows AbortError unchanged when request is aborted', async () => {
    const abortError = new DOMException('The operation was aborted.', 'AbortError');
    const controller = new AbortController();
    fetchMock.mockRejectedValue(abortError);

    await expect(getCharacter(1, controller.signal)).rejects.toBe(abortError);
  });

  it('wraps network errors with cause', async () => {
    const cause = new TypeError('Failed to fetch');
    fetchMock.mockRejectedValue(cause);

    await expect(getCharacter(1)).rejects.toMatchObject({
      message: 'Network error while fetching character',
      cause,
    });
  });

  it('throws ApiError on non-OK HTTP status', async () => {
    fetchMock.mockResolvedValue(createMockResponse({ error: 'Character not found' }, 404));

    try {
      await getCharacter(9999);
      expect.unreachable('Expected getCharacter to throw');
    } catch (error) {
      expect(isApiError(error)).toBe(true);
      if (isApiError(error)) {
        expect(error.status).toBe(404);
        expect(error.message).toBe(API_ERROR_MESSAGES.fetchCharacter);
      }
    }
  });

  it('throws invalidResponseShape when character payload is malformed', async () => {
    fetchMock.mockResolvedValue(createMockResponse({ id: 'bad-id' }));

    await expect(getCharacter(1)).rejects.toThrow(API_ERROR_MESSAGES.invalidResponseShape);
  });
});
