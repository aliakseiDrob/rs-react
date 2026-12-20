import { API_ERROR_NAME } from './constants';

export type ApiError = Error & {
  readonly name: typeof API_ERROR_NAME;
  readonly status: number;
};

export function createApiError(status: number, message: string): ApiError {
  return Object.assign(new Error(message), {
    name: API_ERROR_NAME,
    status,
  });
}
