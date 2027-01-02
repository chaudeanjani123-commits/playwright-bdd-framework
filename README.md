# Playwright BDD Framework

A beginner-friendly browser automation framework using Playwright as the browser
automation library and Cucumber as the BDD test runner. It does not use the
Playwright Test runner.

## A. Project architecture

```text
features/             Gherkin feature files and scenarios
step-definitions/     Cucumber Given/When/Then implementations
pages/                Page Object Model classes and UI interactions
hooks/                Per-scenario browser setup, teardown, and screenshots
config/               Environment loading and QA/UAT environment files
test-runner/          Cucumber process launcher and report orchestration
utils/                Typed Cucumber World and HTML report generation
cucumber.js           Cucumber CLI defaults for TypeScript, features, and JSON
reports/              Generated Cucumber JSON and HTML reports
screenshots/           Screenshots captured for failed scenarios
playwright.config.ts   Shared Playwright browser settings (not a Test runner config)
tsconfig.json          TypeScript compiler configuration
package.json            Dependencies and npm scripts
```

The feature file is written in Gherkin, a readable format using `Given`, `When`,
`Then`, and tags. Step definitions bind each Gherkin sentence to TypeScript code.
Those definitions delegate UI work to `LoginPage`, following the Page Object
Model so selectors and interactions are reusable and kept out of the steps.

## B. Installation

From this project directory:

```bash
npm install
```

## C. Install Playwright browsers

Install the Chromium browser used by default:

```bash
npx playwright install chromium
```

To use another browser, install it and set `BROWSER=firefox` or `BROWSER=webkit`.

## D. Configure environments

Edit `config/.env.qa` or `config/.env.uat`. Both sample files are configured for
the SauceDemo test site and its public demo credentials.

```dotenv
BASE_URL=https://www.saucedemo.com/
USERNAME=standard_user
PASSWORD=secret_sauce
```

Select the environment with `TEST_ENV=qa` or `TEST_ENV=uat`. The default is `qa`.
Optional settings are `BROWSER` (`chromium`, `firefox`, or `webkit`), `HEADLESS`
(`true` or `false`), `TIMEOUT_MS` (a positive number), and `INVALID_USERNAME`
and `INVALID_PASSWORD`. Invalid credentials default to the configured credentials
with `_invalid` appended. For example:

```powershell
$env:TEST_ENV="uat"
npm run test:bdd
```

## E. Execute all BDD tests

```bash
npm run test:bdd
```

## F. Execute a specific feature

```bash
npm run test:bdd -- features/login.feature
```

## G. Execute a specific scenario or tag

Run all smoke scenarios:

```bash
npm run test:bdd -- --tags "@smoke"
```

Run a scenario by its title:

```bash
npm run test:bdd -- --name "Successful login with valid credentials"
```

The direct Cucumber tag command also works because `cucumber.js` configures
TypeScript support and the feature path:

```bash
npx cucumber-js --tags "@smoke"
```

That direct command writes the Cucumber JSON report. Use the npm runner to also
generate the HTML report.

## H. Run in headed mode

```bash
npm run test:bdd:headed
```

Or set `HEADLESS=false` in the environment.

## I. Generate the HTML report

Every run produces both `reports/cucumber-report.json` and
`reports/cucumber-report.html`. The explicit report script is:

```bash
npm run test:bdd:html
```

The report includes features, scenarios, steps, status, duration, failure
messages, and attached failure screenshots.

## J. Failure screenshots

Each scenario gets a fresh BrowserContext. When a scenario fails, the `After`
hook saves a full-page PNG under `screenshots/` and attaches its bytes to the
Cucumber JSON result. The HTML reporter renders the attachment inline. The hook
then closes the page, context, and browser even when screenshot capture fails.

## K. End-to-end execution

```text
Feature File
     ↓
Cucumber
     ↓
Step Definition
     ↓
Page Object
     ↓
Playwright
     ↓
Browser
     ↓
Application
     ↓
Cucumber Report
```

The TypeScript runner starts the Cucumber CLI, loads TypeScript step definitions
and hooks through `tsx`, and writes Cucumber JSON. It then converts those results
and any embedded screenshots into a readable HTML report. Cucumber continues
with remaining scenarios after an individual scenario fails.
