import { test as base, expect } from '@playwright/test';
import { LoginPage } from '@pages/LoginPage';
import { InventoryPage } from '@pages/InventoryPage';
import { CartPage } from '@pages/CartPage';
import { CheckoutPage } from '@pages/CheckoutPage';
import { PostsApi } from '@api/PostsApi';

/**
 * Custom fixtures: tests ask for what they need (`{ inventoryPage }`) instead of
 * creating page objects themselves. Fixtures are lazy: only created when used.
 *
 * Always import `test` and `expect` from '@fixtures/index' in spec files.
 */
interface PageFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  postsApi: PostsApi;
}

export const test = base.extend<PageFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },
  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },
  checkoutPage: async ({ page }, use) => {
    await use(new CheckoutPage(page));
  },
  postsApi: async ({ request }, use) => {
    await use(new PostsApi(request));
  },
});

export { expect };
