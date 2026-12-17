import { test, expect } from '@fixtures/index';
import { users } from '@data/users';

// Login tests must start logged out: override the stored session from the setup project.
test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in', { tag: ['@smoke', '@mobile'] }, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);

    await inventoryPage.waitForLoaded();
    await expect(inventoryPage.items).toHaveCount(6);
  });

  test('locked out user sees an error', { tag: '@regression' }, async ({ loginPage }) => {
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);

    await expect(loginPage.errorMessage).toHaveText('Epic sadface: Sorry, this user has been locked out.');
  });

  // Data-driven: one test per row.
  const invalidLogins = [
    { case: 'empty username', username: '', password: 'secret', error: 'Username is required' },
    { case: 'empty password', username: 'standard_user', password: '', error: 'Password is required' },
    {
      case: 'wrong credentials',
      username: users.invalid.username,
      password: users.invalid.password,
      error: 'Username and password do not match any user in this service',
    },
  ];

  for (const { case: name, username, password, error } of invalidLogins) {
    test(`shows validation error for ${name}`, { tag: '@regression' }, async ({ loginPage }) => {
      await loginPage.login(username, password);

      await expect(loginPage.errorMessage).toContainText(error);
    });
  }

  test('user can log out', { tag: '@regression' }, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);
    await inventoryPage.waitForLoaded();

    await inventoryPage.header.logout();

    await expect(loginPage.loginButton).toBeVisible();
    await expect(page).toHaveURL('/');
  });
});
