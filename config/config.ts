import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import dotenv from 'dotenv';

export type BrowserName = 'chromium' | 'firefox' | 'webkit';

export interface FrameworkConfig {
  baseUrl: string;
  username: string;
  password: string;
  browser: BrowserName;
  headless: boolean;
  timeout: number;
}

const testEnvironment = process.env.TEST_ENV ?? 'qa';
const environmentFile = resolve(__dirname, `.env.${testEnvironment}`);

if (!existsSync(environmentFile)) {
  throw new Error(
    `Environment file "${environmentFile}" was not found. Set TEST_ENV to "qa" or "uat".`,
  );
}

// Override ambient variables such as Windows USERNAME with the selected test environment.
const dotenvResult = dotenv.config({ path: environmentFile, override: true });
if (dotenvResult.error) {
  throw new Error(`Unable to load environment file "${environmentFile}".`, {
    cause: dotenvResult.error,
  });
}

function requiredEnvironmentValue(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable "${name}" in ${environmentFile}.`);
  }
  return value;
}

function readBrowser(): BrowserName {
  const browser = (process.env.BROWSER ?? 'chromium').toLowerCase();
  if (browser === 'chromium' || browser === 'firefox' || browser === 'webkit') {
    return browser;
  }
  throw new Error(`Unsupported BROWSER "${browser}". Choose chromium, firefox, or webkit.`);
}

function readHeadless(): boolean {
  const value = (process.env.HEADLESS ?? 'true').toLowerCase();
  if (value === 'true') return true;
  if (value === 'false') return false;
  throw new Error(`Invalid HEADLESS value "${value}". Use true or false.`);
}

function readTimeout(): number {
  const timeout = Number(process.env.TIMEOUT_MS ?? 30000);
  if (!Number.isFinite(timeout) || timeout <= 0) {
    throw new Error('TIMEOUT_MS must be a positive number.');
  }
  return timeout;
}

const baseUrl = requiredEnvironmentValue('BASE_URL');
try {
  new URL(baseUrl);
} catch (error) {
  throw new Error(`BASE_URL must be a valid absolute URL; received "${baseUrl}".`, {
    cause: error,
  });
}

export const frameworkConfig: FrameworkConfig = {
  baseUrl,
  username: requiredEnvironmentValue('USERNAME'),
  password: requiredEnvironmentValue('PASSWORD'),
  browser: readBrowser(),
  headless: readHeadless(),
  timeout: readTimeout(),
};
