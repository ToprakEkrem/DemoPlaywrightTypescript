import { test as setup } from '@fixtures/index';
import { users } from '@data/users';
import { STORAGE_STATE } from '@config/constants';

/**
 * Logs in once via the UI and saves the session (cookies + localStorage) to .auth/user.json.
 * The UI projects reuse it via `storageState`, so tests start already logged in.
 */
setup('authenticate as standard user', async ({ page, loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login(users.standard.username, users.standard.password);
  await inventoryPage.waitForLoaded();

  await page.context().storageState({ path: STORAGE_STATE });
});
