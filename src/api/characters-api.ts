import type { CharacterResponse } from '../types/types';
import { isCharacterResponse } from './api-guards';

const BASE_URL = 'https://rickandmortyapi.com/api/character';
const httpErrorPrefix = 'Failed to fetch characters';

export interface GetCharactersParams {
  page?: number;
  name?: string;
  signal?: AbortSignal;
}

export async function getCharacters({
  page = 1,
  name,
  signal,
}: GetCharactersParams = {}): Promise<CharacterResponse> {
  const params = new URLSearchParams({ page: String(page) });
  const trimmedName = name?.trim();

  if (trimmedName) {
    params.set('name', trimmedName);
  }
  let response: Response;
  try {
    response = await fetch(`${BASE_URL}?page=${page}`, { signal });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new Error('Network error while fetching characters', {
      cause: error,
    });
  }
  if (!response.ok) {
    throw new Error(`${httpErrorPrefix} (${response.status}).`);
  }
  const data: unknown = await response.json();

  if (!isCharacterResponse(data)) {
    throw new Error('Invalid characters response shape.');
  }

  return data;
}
