import { logger } from './logger';

export interface RetryOptions {
  retries?: number;
  delayMs?: number;
  /** Multiplier for the delay after each attempt (exponential backoff). */
  backoff?: number;
}

/**
 * Retries an async action, e.g. preparing test data via a flaky API.
 * NOTE: for UI checks prefer Playwright's built-in auto-waiting, `expect(...).toPass()` or `expect.poll()`.
 */
export async function retry<T>(action: () => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const { retries = 3, delayMs = 500, backoff = 2 } = options;
  let delay = delayMs;
  let lastError: unknown;

  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      return await action();
    } catch (error) {
      lastError = error;
      if (attempt > retries) break;
      logger.warn(`Attempt ${attempt} failed, retrying in ${delay}ms`, error);
      await sleep(delay);
      delay *= backoff;
    }
  }
  throw lastError;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
