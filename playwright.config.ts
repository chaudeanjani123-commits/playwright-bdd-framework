// Shared Playwright browser settings for this framework. Cucumber, not the
// Playwright Test runner, executes the scenarios. Keep this config aligned
// with the environment loader used by the Cucumber hooks and page objects.
import { frameworkConfig } from './config/config';

export type BrowserName = 'chromium' | 'firefox' | 'webkit';

export const config = {
 testEnvironment: frameworkConfig.testEnvironment,
 baseUrl: frameworkConfig.baseUrl,
 browserName: frameworkConfig.browser,
 headless: frameworkConfig.headless,
 timeout: frameworkConfig.timeout,
 credentials: {
 username: frameworkConfig.username,
 password: frameworkConfig.password,

 },
} as const;    