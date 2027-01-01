import type { Page } from 'playwright';
import { frameworkConfig } from '../config/config';

// Page Object Model: this class keeps login selectors and UI behavior in one place.
export class LoginPage {
  private readonly usernameInput: ReturnType<Page['locator']>;
  private readonly passwordInput: ReturnType<Page['locator']>;
  private readonly loginButton: ReturnType<Page['locator']>;
  private readonly errorMessage: ReturnType<Page['locator']>;
  private readonly inventoryContainer: ReturnType<Page['locator']>;

  constructor(private readonly page: Page) {
    this.usernameInput = page.locator('#user-name');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#login-button');
    this.errorMessage = page.locator('[data-test="error"]');
    this.inventoryContainer = page.locator('[data-test="inventory-container"]');
  }

  async navigateToLoginPage(): Promise<void> {
    await this.page.goto(frameworkConfig.baseUrl, { timeout: frameworkConfig.timeout });
  }

  async enterUsername(username: string): Promise<void> {
    await this.usernameInput.fill(username, { timeout: frameworkConfig.timeout });
  }

  async enterPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password, { timeout: frameworkConfig.timeout });
  }

  async clickLogin(): Promise<void> {
    await this.loginButton.click({ timeout: frameworkConfig.timeout });
  }

  async verifySuccessfulLogin(): Promise<void> {
    await this.inventoryContainer.waitFor({
      state: 'visible',
      timeout: frameworkConfig.timeout,
    });

    if (!this.page.url().endsWith('/inventory.html')) {
      throw new Error(`Expected the inventory page after login, but landed on "${this.page.url()}".`);
    }
  }

  async verifyLoginError(): Promise<void> {
    await this.errorMessage.waitFor({
      state: 'visible',
      timeout: frameworkConfig.timeout,
    });

    const message = (await this.errorMessage.textContent())?.trim();
    if (!message) {
      throw new Error('The login error element was visible but did not contain an error message.');
    }
  }
}
