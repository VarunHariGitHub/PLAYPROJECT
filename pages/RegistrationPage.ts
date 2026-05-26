import { Page, Locator, expect } from '@playwright/test';

export class RegistrationPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly createAccountButton: Locator;
  readonly signInLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.locator('#register-email');
    this.passwordInput = page.locator('#register-password');
    this.confirmPasswordInput = page.getByPlaceholder('Repeat your password');
    this.createAccountButton = page.getByRole('button', { name: 'Create Account' });
    this.signInLink = page.getByRole('link', { name: 'Sign in' });
  }

  async navigate(): Promise<void> {
    await this.page.goto('/register');
  }

  async expectPageOpened(): Promise<void> {
    await expect(this.page).toHaveURL(/\/register/);
  }

  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string): Promise<void> {
    await this.passwordInput.fill(password);
  }

  async fillConfirmPassword(password: string): Promise<void> {
    await this.confirmPasswordInput.fill(password);
  }

  async clickCreateAccount(): Promise<void> {
    await this.createAccountButton.click();
  }

  async register(
    email: string,
    password: string,
    confirmPassword?: string,
  ): Promise<void> {
    await this.fillEmail(email);
    await this.fillPassword(password);
    await this.fillConfirmPassword(confirmPassword ?? password);
    await this.clickCreateAccount();
    // After successful registration, the user is redirected away from /register
    await this.page.waitForURL(/^(?!.*\/register)/, { timeout: 15_000 });
  }

  async clickSignIn(): Promise<void> {
    await this.signInLink.click();
  }
}
