import { expect, type Page } from '@playwright/test';
import { HeaderComponent } from '@components/HeaderComponent';

/**
 * Base class for all page objects.
 * - Holds the Page instance and shared components.
 * - Every page defines its own relative `path` and a `waitForLoaded()` check.
 * - Page objects contain locators + actions; assertions about business rules belong in the tests.
 */
export abstract class BasePage {
  readonly header: HeaderComponent;

  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {
    this.header = new HeaderComponent(page);
  }

  /** Navigates to this page (relative to baseURL) and waits until it is ready. */
  async goto(): Promise<void> {
    await this.page.goto(this.path);
    await this.waitForLoaded();
  }

  /** Default "page is ready" check: URL matches the page path. Override for something stronger. */
  async waitForLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(new RegExp(`${escapeRegExp(this.path)}$`));
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
