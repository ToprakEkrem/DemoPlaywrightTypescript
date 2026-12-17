/** Shared constants. Keep magic strings/numbers out of tests and page objects. */
export const STORAGE_STATE = '.auth/user.json';

export const TIMEOUTS = {
  short: 5_000,
  medium: 15_000,
  long: 30_000,
} as const;
