import { defineConfig, devices, type ReporterDescription } from '@playwright/test';
import { env } from './src/config/env';
import { STORAGE_STATE } from './src/config/constants';

const isCI = !!process.env.CI;

/**
 * Reporters:
 * - Locally: list + HTML report (opens on failure).
 * - CI: blob (merged into one HTML report after all shards finished)
 *   + JUnit (published to the Azure DevOps "Tests" tab).
 */
const reporters: ReporterDescription[] = isCI
  ? [['list'], ['blob', { outputDir: 'blob-report' }], ['junit', { outputFile: 'test-results/junit/results.xml' }]]
  : [['list'], ['html', { open: 'on-failure', outputFolder: 'playwright-report' }]];

export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results/artifacts',

  fullyParallel: true,
  forbidOnly: isCI, // fail the build when a test.only slipped in
  retries: isCI ? 2 : 0,
  workers: isCI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 5_000 },

  reporter: reporters,

  use: {
    baseURL: env.BASE_URL,
    testIdAttribute: 'data-test', // saucedemo uses data-test="..." attributes
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
    headless: env.HEADLESS,
  },

  projects: [
    // 1. Logs in once and stores the session, reused by the UI projects.
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/,
    },

    // 2. UI projects (depend on setup → already logged in).
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'webkit',
      testDir: './tests/ui',
      use: { ...devices['Desktop Safari'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'mobile-chrome',
      testDir: './tests/ui',
      grep: /@mobile/,
      use: { ...devices['Pixel 7'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },

    // 3. API project: no browser needed.
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: env.API_BASE_URL },
    },
  ],
});
