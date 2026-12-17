import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { logger } from '@helpers/logger';

type RequestOptions = Parameters<APIRequestContext['fetch']>[1];

/**
 * Base API client: wraps Playwright's APIRequestContext with logging and status checks.
 * Extend it per resource (see PostsApi) to keep endpoints and payloads in one place.
 */
export abstract class ApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async send(method: string, url: string, options: RequestOptions = {}): Promise<APIResponse> {
    const response = await this.request.fetch(url, { method, ...options });
    logger.debug(`${method} ${url} → ${response.status()}`);
    return response;
  }

  /** Sends the request, asserts the expected status and returns the parsed JSON body. */
  protected async sendJson<T>(
    method: string,
    url: string,
    expectedStatus: number,
    options: RequestOptions = {},
  ): Promise<T> {
    const response = await this.send(method, url, options);
    expect(response.status(), `${method} ${url} returned: ${await response.text()}`).toBe(expectedStatus);
    return (await response.json()) as T;
  }

  protected get<T>(url: string, expectedStatus = 200, options?: RequestOptions): Promise<T> {
    return this.sendJson<T>('GET', url, expectedStatus, options);
  }

  protected post<T>(url: string, data: unknown, expectedStatus = 201): Promise<T> {
    return this.sendJson<T>('POST', url, expectedStatus, { data });
  }

  protected put<T>(url: string, data: unknown, expectedStatus = 200): Promise<T> {
    return this.sendJson<T>('PUT', url, expectedStatus, { data });
  }

  protected async delete(url: string, expectedStatus = 200): Promise<void> {
    const response = await this.send('DELETE', url);
    expect(response.status()).toBe(expectedStatus);
  }
}
