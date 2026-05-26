import { Page, Locator, expect } from '@playwright/test';

export class CancelBookingDialog {
  readonly page: Page;

  readonly dialog: Locator;
  readonly dialogTitle: Locator;
  readonly dialogMessage: Locator;
  readonly cancelBtn: Locator;
  readonly confirmCancelBtn: Locator;
  readonly successToast: Locator;
  readonly dismissBtn: Locator;

  constructor(page: Page) {
    this.page = page;

    this.dialog = page.locator('[role="dialog"]');
    this.dialogTitle = page.getByRole('heading', { name: /Cancel this booking/i });
    // Dialog message is a <p> inside the dialog (no data-testid)
    this.dialogMessage = page.locator('[role="dialog"] p').first();
    this.cancelBtn = page.locator('[role="dialog"]').getByRole('button', { name: 'Cancel', exact: true });
    this.confirmCancelBtn = page.getByRole('button', { name: 'Yes, cancel it' });
    // Success toast inside aria-live container at page bottom (auto-dismisses in ~3s)
    this.successToast = page.locator('[aria-live="polite"] p:has-text("Booking cancelled successfully")');
    // Dismiss button on toast has aria-label="Dismiss" (not text "Dismiss")
    this.dismissBtn = page.getByRole('button', { name: 'Dismiss' });
  }

  async isDialogVisible(): Promise<boolean> {
    return this.dialog.isVisible();
  }

  async getDialogTitle(): Promise<string> {
    return (await this.dialogTitle.textContent()) ?? '';
  }

  async getDialogMessage(): Promise<string> {
    return (await this.dialogMessage.textContent()) ?? '';
  }

  async clickCancel(): Promise<void> {
    await this.cancelBtn.click();
  }

  async clickConfirmCancel(): Promise<void> {
    await this.confirmCancelBtn.click();
  }

  async isSuccessToastVisible(): Promise<boolean> {
    return this.successToast.isVisible();
  }

  async getSuccessToastText(): Promise<string> {
    return (await this.successToast.textContent()) ?? '';
  }

  async dismissToast(): Promise<void> {
    await this.dismissBtn.click();
  }
}