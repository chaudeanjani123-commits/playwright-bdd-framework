import { mkdir } from 'node:fs/promises';
import { resolve } from 'node:path';
import {
  After,
  Before,
  setDefaultTimeout,
  setWorldConstructor,
  Status,
} from '@cucumber/cucumber';
import { chromium, firefox, webkit } from 'playwright';
import { frameworkConfig } from '../config/config';
import { LoginPage } from '../pages/LoginPage';
import { CustomWorld } from '../utils/world';

// Hooks provide scenario setup and teardown. A fresh BrowserContext isolates each scenario.
setWorldConstructor(CustomWorld);
setDefaultTimeout(frameworkConfig.timeout);

Before(async function (this: CustomWorld) {
  const browserType = {
    chromium,
    firefox,
    webkit,
  }[frameworkConfig.browser];

  // Browser is the process; BrowserContext is an isolated browser session; Page is a tab.
  this.browser = await browserType.launch({ headless: frameworkConfig.headless });
  this.context = await this.browser.newContext();
  this.page = await this.context.newPage();
  this.loginPage = new LoginPage(this.page);
});

After(async function (this: CustomWorld, scenario) {
  let screenshotError: unknown;

  if (scenario.result?.status === Status.FAILED && this.page) {
    try {
      const screenshotsDirectory = resolve(process.cwd(), 'screenshots');
      await mkdir(screenshotsDirectory, { recursive: true });
      const safeScenarioName = scenario.pickle.name.replace(/[^a-z0-9-_]+/gi, '_');
      const screenshotPath = resolve(
        screenshotsDirectory,
        `${safeScenarioName}-${Date.now()}.png`,
      );
      const screenshot = await this.page.screenshot({ path: screenshotPath, fullPage: true });
      await this.attach(screenshot, 'image/png');

      if (scenario.result.message) {
        await this.attach(scenario.result.message, 'text/plain');
      }
    } catch (error) {
      screenshotError = error;
    }
  }

  const closeErrors: unknown[] = [];
  for (const resource of [this.page, this.context, this.browser]) {
    if (!resource) continue;
    try {
      await resource.close();
    } catch (error) {
      closeErrors.push(error);
    }
  }

  const cleanupErrors = [screenshotError, ...closeErrors].filter(
    (error): error is unknown => error !== undefined,
  );
  if (cleanupErrors.length > 0) {
    const messages = cleanupErrors.map((error) =>
      error instanceof Error ? error.message : String(error),
    );
    throw new Error(
      `Scenario cleanup failed: ${messages.join('; ')}`,
      { cause: cleanupErrors[0] },
    );
  }
});
