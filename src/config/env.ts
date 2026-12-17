import path from 'node:path';
import fs from 'node:fs';
import dotenv from 'dotenv';

/**
 * Environment loading order (first value wins, dotenv never overrides):
 *  1. Real environment variables (e.g. Azure DevOps pipeline variables / variable groups)
 *  2. .env.local               → personal overrides + secrets, NEVER committed
 *  3. env/.env.<TEST_ENV>      → non-secret settings per environment, committed
 *
 * Select the environment with TEST_ENV=dev|staging (default: dev).
 */
export type TestEnvironment = 'dev' | 'staging';

const rootDir = path.resolve(__dirname, '..', '..');

function loadEnvFile(file: string): void {
  if (fs.existsSync(file)) {
    dotenv.config({ path: file, quiet: true });
  }
}

// .env.local first, so it can also set TEST_ENV.
loadEnvFile(path.join(rootDir, '.env.local'));

const testEnv = (process.env.TEST_ENV ?? 'dev') as TestEnvironment;
const envFile = path.join(rootDir, 'env', `.env.${testEnv}`);
if (!fs.existsSync(envFile)) {
  throw new Error(`Unknown TEST_ENV "${testEnv}": ${envFile} does not exist.`);
}
loadEnvFile(envFile);

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable "${name}" for TEST_ENV="${testEnv}". ` +
        `Add it to .env.local (see .env.example) or set it as a pipeline variable.`,
    );
  }
  return value;
}

function optional(name: string, fallback: string): string {
  return process.env[name] ?? fallback;
}

function bool(name: string, fallback: boolean): boolean {
  const value = process.env[name];
  return value === undefined ? fallback : ['true', '1', 'yes'].includes(value.toLowerCase());
}

export const env = {
  TEST_ENV: testEnv,
  BASE_URL: required('BASE_URL'),
  API_BASE_URL: required('API_BASE_URL'),
  USERNAME: required('APP_USERNAME'),
  PASSWORD: required('APP_PASSWORD'),
  HEADLESS: bool('HEADLESS', true),
  LOG_LEVEL: optional('LOG_LEVEL', 'info'),
} as const;
