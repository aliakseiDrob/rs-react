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
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}?${params.toString()}`, { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new Error('Network error while fetching characters', {
      cause: error,
    });
  }
  if (!response.ok) {
    throw createApiError(response.status, API_ERROR_MESSAGES.fetchCharacters);
  }

  const data: unknown = await response.json();

  if (!isCharacterResponse(data)) {
    throw new Error(API_ERROR_MESSAGES.invalidResponseShape);
  }

  return data;
}

export async function getCharacter(id: number, signal?: AbortSignal): Promise<Character> {
  const response = await fetch(`${BASE_URL}/${id}`, { signal });

  if (!response.ok) {
    throw createApiError(response.status, API_ERROR_MESSAGES.fetchCharacter);
  }

  const data: unknown = await response.json();
  if (!isCharacter(data)) {
    throw new Error(API_ERROR_MESSAGES.invalidResponseShape);
  }

  return data;
}
