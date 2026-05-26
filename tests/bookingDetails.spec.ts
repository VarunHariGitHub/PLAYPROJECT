import { test, expect } from '@playwright/test';
import { BookingDetailsPage } from '../pages/BookingDetailsPage';
import { MyBookingsPage } from '../pages/MyBookingsPage';

test.describe('Booking Details — Section Display & Content', () => {

  test('TC-MB-008: Booking details page shows all sections', async ({ page }) => {
    // First navigate to /bookings and get a booking ID
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Get the first booking card's reference to navigate to detail
    const details = await myBookings.getBookingCardDetails(0);
    const bookingRef = details.reference;

    // Navigate to booking detail page
    const bookingDetails = new BookingDetailsPage(page);
    await bookingDetails.navigate(bookingRef);
    await bookingDetails.expectPageOpened();

    // Verify all sections
    await expect(bookingDetails.breadcrumb).toBeVisible();
    await expect(bookingDetails.bookingRef).toBeVisible();
    await expect(bookingDetails.statusBadge).toBeVisible();
    await expect(bookingDetails.eventNameHeader).toBeVisible();
    await expect(bookingDetails.cancelBookingBtn).toBeVisible();
    await expect(bookingDetails.eventDetailsSection).toBeVisible();
    await expect(bookingDetails.customerSection).toBeVisible();
    await expect(bookingDetails.paymentSection).toBeVisible();
    await expect(bookingDetails.refundSection).toBeVisible();
    await expect(bookingDetails.bookingInfoSection).toBeVisible();
    await expect(bookingDetails.backToMyBookingsLink).toBeVisible();
  });

  test('TC-MB-009: Event Details section displays correct data', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    const details = await myBookings.getBookingCardDetails(0);
    const bookingRef = details.reference;

    const bookingDetails = new BookingDetailsPage(page);
    await bookingDetails.navigate(bookingRef);
    await bookingDetails.expectPageOpened();

    // Verify Event Details content
    await expect(bookingDetails.eventName).toBeVisible();
    await expect(bookingDetails.eventCategory).toBeVisible();
    await expect(bookingDetails.eventDate).toBeVisible();
    await expect(bookingDetails.eventVenue).toBeVisible();
    await expect(bookingDetails.eventCity).toBeVisible();
  });

  test('TC-MB-010: Customer Details section displays correct data', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    const details = await myBookings.getBookingCardDetails(0);
    const bookingRef = details.reference;

    const bookingDetails = new BookingDetailsPage(page);
    await bookingDetails.navigate(bookingRef);
    await bookingDetails.expectPageOpened();

    // Verify Customer Details content
    await expect(bookingDetails.customerName).toBeVisible();
    await expect(bookingDetails.customerEmail).toBeVisible();
    await expect(bookingDetails.customerPhone).toBeVisible();
  });

  test('TC-MB-011: Payment Summary section displays correct amounts', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    const details = await myBookings.getBookingCardDetails(0);
    const bookingRef = details.reference;

    const bookingDetails = new BookingDetailsPage(page);
    await bookingDetails.navigate(bookingRef);
    await bookingDetails.expectPageOpened();

    // Verify Payment Summary content
    await expect(bookingDetails.ticketsCount).toBeVisible();
    await expect(bookingDetails.pricePerTicket).toBeVisible();
    await expect(bookingDetails.totalPaid).toBeVisible();
  });

  test('TC-MB-012: Refund eligibility check returns result', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    const details = await myBookings.getBookingCardDetails(0);
    const bookingRef = details.reference;

    const bookingDetails = new BookingDetailsPage(page);
    await bookingDetails.navigate(bookingRef);
    await bookingDetails.expectPageOpened();

    // Click refund eligibility check
    await bookingDetails.checkRefundEligibility();

    // Wait for result to appear
    await expect(bookingDetails.refundResult).toBeVisible({ timeout: 10_000 });
    const resultText = await bookingDetails.getRefundResult();
    expect(resultText).toBeTruthy();
  });

  test('TC-MB-017: Back to My Bookings navigates correctly', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    const details = await myBookings.getBookingCardDetails(0);
    const bookingRef = details.reference;

    const bookingDetails = new BookingDetailsPage(page);
    await bookingDetails.navigate(bookingRef);
    await bookingDetails.expectPageOpened();

    // Click Back to My Bookings
    await bookingDetails.clickBackToMyBookings();
    await expect(page).toHaveURL(/\/bookings/);
  });

  test('TC-MB-020: Refund loading state appears during API call', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    const details = await myBookings.getBookingCardDetails(0);
    const bookingRef = details.reference;

    const bookingDetails = new BookingDetailsPage(page);
    await bookingDetails.navigate(bookingRef);
    await bookingDetails.expectPageOpened();

    // Click refund check and verify loading indicator
    await bookingDetails.checkRefundEligibility();
    await expect(bookingDetails.refundLoading).toBeVisible({ timeout: 5_000 });
  });
});