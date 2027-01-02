import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import dotenv from 'dotenv';

export type BrowserName = 'chromium' | 'firefox' | 'webkit';

export interface FrameworkConfig {
  testEnvironment: 'qa' | 'uat';
  baseUrl: string;
  username: string;
  password: string;
  
  browser: BrowserName;
  headless: boolean;
  timeout: number;
}

const configuredEnvironment = (process.env.TEST_ENV ?? 'qa').toLowerCase();
if (configuredEnvironment !== 'qa' && configuredEnvironment !== 'uat') {
  throw new Error(
    `Unsupported TEST_ENV "${configuredEnvironment}". Choose "qa" or "uat".`,
  );
}
const testEnvironment = configuredEnvironment;
const environmentFile = resolve(__dirname, `.env.${testEnvironment}`);

// Local env files are optional when CI supplies APP_* values directly.
if (existsSync(environmentFile)) {
  const dotenvResult = dotenv.config({ path: environmentFile, override: true });
  if (dotenvResult.error) {
    throw new Error(`Unable to load environment file "${environmentFile}".`, {
      cause: dotenvResult.error,
    });
  }
}

function requiredEnvironmentValue(name: string, appName?: string): string {
  const value = (appName ? process.env[appName] : undefined)?.trim()
    || process.env[name]?.trim();
  if (!value) {
    const sources = appName ? `${appName} or ${name}` : name;
    throw new Error(
      `Missing required environment variable "${sources}". Set it in ${environmentFile} or the process environment.`,
    );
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
  const timeout = Number(process.env.TIMEOUT_MS ?? process.env.TIMEOUT ?? 30000);
  if (!Number.isFinite(timeout) || timeout <= 0) {
    throw new Error('TIMEOUT_MS (or TIMEOUT) must be a positive number.');
  }
  return timeout;
}

const baseUrl = requiredEnvironmentValue('BASE_URL', 'APP_BASE_URL');
try {
  new URL(baseUrl);
} catch (error) {
  throw new Error(`BASE_URL must be a valid absolute URL; received "${baseUrl}".`, {
    cause: error,
  });
}

export const frameworkConfig: FrameworkConfig = {
  testEnvironment,
  baseUrl,
  username: requiredEnvironmentValue('USERNAME', 'APP_USERNAME'),
  password: requiredEnvironmentValue('PASSWORD', 'APP_PASSWORD'),
  invalidUsername: process.env.INVALID_USERNAME?.trim()
    || `${requiredEnvironmentValue('USERNAME', 'APP_USERNAME')}_invalid`,
  invalidPassword: process.env.INVALID_PASSWORD?.trim()
    || `${requiredEnvironmentValue('PASSWORD', 'APP_PASSWORD')}_invalid`,
  browser: readBrowser(),
  headless: readHeadless(),
  timeout: readTimeout(),
};
