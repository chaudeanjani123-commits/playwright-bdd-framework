import { Given, When, Then } from '@cucumber/cucumber';
import { frameworkConfig } from '../config/config';
import { CustomWorld } from '../utils/world';

// Step definitions connect the plain-language Gherkin steps to the page object.
Given('I navigate to the login page', async function (this: CustomWorld) {
  if (!this.loginPage) throw new Error('Login page was not initialized by the Before hook.');
  await this.loginPage.navigateToLoginPage();
});

When('I enter valid username and password', async function (this: CustomWorld) {
  if (!this.loginPage) throw new Error('Login page was not initialized by the Before hook.');
  await this.loginPage.enterUsername(frameworkConfig.username);
  await this.loginPage.enterPassword(frameworkConfig.password);
});

When('I enter invalid username and password', async function (this: CustomWorld) {
  if (!this.loginPage) throw new Error('Login page was not initialized by the Before hook.');
  await this.loginPage.enterUsername(`${frameworkConfig.username}_invalid`);
  await this.loginPage.enterPassword(`${frameworkConfig.password}_invalid`);
});

When('I click the login button', async function (this: CustomWorld) {
  if (!this.loginPage) throw new Error('Login page was not initialized by the Before hook.');
  await this.loginPage.clickLogin();
});

Then('I should be successfully logged in', async function (this: CustomWorld) {
  if (!this.loginPage) throw new Error('Login page was not initialized by the Before hook.');
  await this.loginPage.verifySuccessfulLogin();
});

Then('I should see a login error message', async function (this: CustomWorld) {
  if (!this.loginPage) throw new Error('Login page was not initialized by the Before hook.');
  await this.loginPage.verifyLoginError();
});
