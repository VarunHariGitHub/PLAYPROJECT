import { test, expect } from '@playwright/test';
import { MyBookingsPage } from '../pages/MyBookingsPage';

test.describe.configure({ mode: 'serial' });

test.describe('My Bookings — Page Navigation & Empty State', () => {

  test('TC-MB-001: Empty state displays correctly when no bookings exist', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Clear all bookings first to ensure empty state
    await myBookings.clickClearAll();

    // Verify empty state: image, heading, description, Browse Events button
    await expect(myBookings.emptyStateImage).toBeVisible();
    await expect(myBookings.emptyStateHeading).toBeVisible();
    await expect(myBookings.emptyStateDescription).toBeVisible();
    await expect(myBookings.browseEventsBtn).toBeVisible();
  });

  test('TC-MB-002: Navigate to MyBookings from navbar link', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    // Start from any page, click navbar link
    await page.goto('/');
    await myBookings.navbarMyBookingsLink.click();

    await myBookings.expectPageOpened();
    await expect(myBookings.mainHeading).toBeVisible();
  });

  test('TC-MB-003: Navigate to MyBookings from home page hero button', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    // Go to home page, click hero button
    await page.goto('/');
    await myBookings.heroMyBookingsBtn.click();

    await myBookings.expectPageOpened();
    await expect(myBookings.mainHeading).toBeVisible();
  });

  test('TC-MB-004: Browse Events redirects to events page from empty state', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Clear all bookings first so the Browse Events button is visible
    await myBookings.clickClearAll();

    // Click Browse Events from empty state
    await myBookings.clickBrowseEvents();
    await expect(page).toHaveURL(/\/events/);
  });

  test('TC-MB-016: Clear all bookings shows empty state', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Click Clear all bookings
    await myBookings.clickClearAll();

    // Verify empty state appears
    await expect(myBookings.emptyStateHeading).toBeVisible();
    await expect(myBookings.emptyStateImage).toBeVisible();
  });

  test('TC-MB-018: Multiple bookings display correctly', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Verify at least 2 booking cards are visible
    const cardCount = await myBookings.getBookingCardCount();
    expect(cardCount).toBeGreaterThanOrEqual(2);

    // Verify each card shows complete details
    for (let i = 0; i < cardCount; i++) {
      const details = await myBookings.getBookingCardDetails(i);
      expect(details.reference).toBeTruthy();
      expect(details.statusBadge).toContain('confirmed');
      expect(details.eventName).toBeTruthy();
      expect(details.date).toBeTruthy();
      expect(details.ticketCount).toBeTruthy();
      expect(details.venue).toBeTruthy();
      expect(details.bookedDate).toBeTruthy();
      expect(details.totalPrice).toBeTruthy();
    }
  });

  test('TC-MB-019: Page title and heading accessibility', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Verify page title
    const title = await myBookings.getPageTitle();
    expect(title).toBe('EventHub — Discover & Book Events');

    // Verify main heading is h1
    await expect(myBookings.mainHeading).toBeVisible();
  });
});

test.describe('My Bookings — Booking Card Details & Navigation', () => {

  test('TC-MB-005: Booking card displays all required details', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Verify first booking card has all details
    const cardVisible = await myBookings.isBookingCardVisible();
    expect(cardVisible).toBe(true);

    const details = await myBookings.getBookingCardDetails(0);
    expect(details.reference).toBeTruthy();
    expect(details.statusBadge).toContain('confirmed');
    expect(details.eventName).toBeTruthy();
    expect(details.date).toBeTruthy();
    expect(details.ticketCount).toBeTruthy();
    expect(details.venue).toBeTruthy();
    expect(details.bookedDate).toBeTruthy();
    expect(details.totalPrice).toBeTruthy();
  });

  test('TC-MB-006: Booking status badge shows correct status', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Verify status badge shows "confirmed"
    const cardVisible = await myBookings.isBookingCardVisible();
    expect(cardVisible).toBe(true);

    const details = await myBookings.getBookingCardDetails(0);
    expect(details.statusBadge).toContain('confirmed');
  });

  test('TC-MB-007: View Details navigates to booking detail page', async ({ page }) => {
    const myBookings = new MyBookingsPage(page);
    await myBookings.navigate();
    await myBookings.expectPageOpened();

    // Click View Details on first card
    await myBookings.clickViewDetails(0);

    // Verify URL changes to /bookings/{id}
    await expect(page).toHaveURL(/\/bookings\/\w+/);
  });
});