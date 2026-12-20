export const API_ERROR_NAME = 'ApiError' as const;

export const API_ERROR_MESSAGES = {
  fetchCharacters: 'Failed to fetch characters',
  invalidResponseShape: 'Unexpected API response data',
} as const;
