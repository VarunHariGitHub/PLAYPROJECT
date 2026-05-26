import { test, expect } from '@playwright/test';
import { MyBookingsPage } from '../pages/MyBookingsPage';
import { CancelBookingDialog } from '../pages/CancelBookingDialog';

test.describe.configure({ mode: 'serial' });

test.describe('Cancel Booking — Dialog & Confirmation Flow', () => {

  test('TC-MB-013: Cancel booking dialog displays correct content', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Click Cancel Booking on first card
    await myBookings.clickCancelBooking(0);

    // Verify dialog content
    const dialog = new CancelBookingDialog(page);
    await expect(dialog.dialog).toBeVisible();
    await expect(dialog.dialogTitle).toBeVisible();
    await expect(dialog.dialogMessage).toBeVisible();
    await expect(dialog.cancelBtn).toBeVisible();
    await expect(dialog.confirmCancelBtn).toBeVisible();
  });

  test('TC-MB-014: Dismiss dialog via Cancel button', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Open cancel dialog
    await myBookings.clickCancelBooking(0);

    // Dismiss via Cancel
    const dialog = new CancelBookingDialog(page);
    await expect(dialog.dialog).toBeVisible();
    await dialog.clickCancel();

    // Verify dialog closes, no changes to booking
    await expect(dialog.dialog).not.toBeVisible();
  });

  test('TC-MB-015: Confirm cancellation successfully', async ({ page }) => {
    test.setTimeout(120_000);

    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Wait for booking cards to load, then cancel the last booking
    const bookingCards = myBookings.bookingCards;
    await expect(bookingCards.first()).toBeVisible({ timeout: 10_000 });
    const count = await bookingCards.count();
    await myBookings.clickCancelBooking(count - 1);

    // Confirm cancellation
    const dialog = new CancelBookingDialog(page);
    await expect(dialog.dialog).toBeVisible();
    await dialog.clickConfirmCancel();

    // Wait for dialog to close first (API call completed)
    await expect(dialog.dialog).not.toBeVisible({ timeout: 10_000 });

    // Then verify success toast appears (auto-dismisses in ~3s)
    await expect(dialog.successToast).toBeVisible({ timeout: 5_000 });
    const toastText = await dialog.getSuccessToastText();
    expect(toastText).toContain('Booking cancelled successfully');

    // Verify redirected to /bookings
    await expect(page).toHaveURL(/\/bookings/);

    // Verify booking count decreased (wait for DOM to reflect change)
    await expect(bookingCards).toHaveCount(count - 1, { timeout: 10_000 });
  });
});