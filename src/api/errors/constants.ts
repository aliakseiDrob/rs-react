export const API_ERROR_NAME = 'ApiError' as const;

export const API_ERROR_MESSAGES = {
  fetchCharacters: 'Failed to fetch characters',
  fetchCharacter: 'Failed to fetch character',
  invalidResponseShape: 'Unexpected API response data',
} as const;
