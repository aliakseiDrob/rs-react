import type { Character, CharacterResponse } from '../types/types';
import { isCharacter, isCharacterResponse } from './api-guards';
import { API_ERROR_MESSAGES } from './errors/constants';
import { createApiError } from './errors/createApiError';

const BASE_URL = 'https://rickandmortyapi.com/api/character';

export interface GetCharactersParams {
  page?: number;
  name?: string;
  signal?: AbortSignal;
}

async function fetchJson(
  url: string,
  httpErrorMessage: string,
  networkErrorMessage: string,
  signal?: AbortSignal,
): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(url, { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new Error(networkErrorMessage, { cause: error });
  }

  if (!response.ok) {
    throw createApiError(response.status, httpErrorMessage);
  }

  return response.json();
}

export async function getCharacters({
  page = 1,
  name = '',
  signal,
}: GetCharactersParams = {}): Promise<CharacterResponse> {
  const params = new URLSearchParams({ page: String(page) });
  const trimmedName = name.trim();

  if (trimmedName) {
    params.set('name', trimmedName);
  }

  const data = await fetchJson(
    `${BASE_URL}?${params.toString()}`,
    API_ERROR_MESSAGES.fetchCharacters,
    'Network error while fetching characters',
    signal,
  );

  if (!isCharacterResponse(data)) {
    throw new Error(API_ERROR_MESSAGES.invalidResponseShape);
  }

  return data;
}

export async function getCharacter(id: number, signal?: AbortSignal): Promise<Character> {
  const data = await fetchJson(
    `${BASE_URL}/${id}`,
    API_ERROR_MESSAGES.fetchCharacter,
    'Network error while fetching character',
    signal,
  );

  if (!isCharacter(data)) {
    throw new Error(API_ERROR_MESSAGES.invalidResponseShape);
  }

  return data;
}
