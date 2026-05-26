import { Page, Locator, expect } from '@playwright/test';

export class MyBookingsPage {
  readonly page: Page;

  // Navbar
  readonly navbarMyBookingsLink: Locator;

  // Hero section
  readonly heroMyBookingsBtn: Locator;

  // Empty state
  readonly emptyStateImage: Locator;
  readonly emptyStateHeading: Locator;
  readonly emptyStateDescription: Locator;
  readonly browseEventsBtn: Locator;

  // Non-empty state
  readonly clearAllBtn: Locator;
  readonly bookingCards: Locator;
  readonly pageTitle: Locator;
  readonly mainHeading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Navbar — use data-testid to avoid ambiguity with hero and footer links
    this.navbarMyBookingsLink = page.getByTestId('nav-bookings');

    // Hero section
    this.heroMyBookingsBtn = page.getByRole('button', { name: 'My Bookings' });

    // Empty state
    // The empty state uses an SVG icon (not <img>) with no data-testid
    this.emptyStateImage = page.locator('main svg').first();
    this.emptyStateHeading = page.getByRole('heading', { name: 'No bookings yet' });
    // Description paragraph has no data-testid, match by text
    this.emptyStateDescription = page.getByText(/You haven't booked any events yet/);
    this.browseEventsBtn = page.getByRole('button', { name: 'Browse Events' });

    // Non-empty state
    this.clearAllBtn = page.getByRole('button', { name: 'Clear all bookings' });
    this.bookingCards = page.locator('[data-testid="booking-card"]');
    this.pageTitle = page.locator('title');
    this.mainHeading = page.getByRole('heading', { name: 'My Bookings', level: 1 });
  }

  async navigate(): Promise<void> {
    await this.page.goto('/bookings');
  }

  async expectPageOpened(): Promise<void> {
    await expect(this.page).toHaveURL(/\/bookings/);
  }

  async getEmptyState(): Promise<{ image: Locator; heading: Locator; description: Locator }> {
    return {
      image: this.emptyStateImage,
      heading: this.emptyStateHeading,
      description: this.emptyStateDescription,
    };
  }

  async getBrowseEventsBtn(): Promise<Locator> {
    return this.browseEventsBtn;
  }

  async clickBrowseEvents(): Promise<void> {
    await this.browseEventsBtn.click();
    await expect(this.page).toHaveURL(/\/events/);
  }

  async getClearAllBtn(): Promise<Locator> {
    return this.clearAllBtn;
  }

  async clickClearAll(): Promise<void> {
    // Clear all bookings triggers a browser confirm dialog
    this.page.once('dialog', dialog => dialog.accept());
    await this.clearAllBtn.click();
    // Wait for the empty state to appear after clearing
    await this.page.waitForTimeout(2000);
  }

  async getBookingCards(): Promise<Locator> {
    return this.bookingCards;
  }

  async getBookingCardCount(): Promise<number> {
    return this.bookingCards.count();
  }

  async clickViewDetails(index: number): Promise<void> {
    // View Details is a button inside an <a> tag within each booking card
    const viewDetailsBtns = this.bookingCards.locator('a:has-text("View Details")');
    await viewDetailsBtns.nth(index).click();
  }

  async clickCancelBooking(index: number): Promise<void> {
    const cancelBtns = this.page.locator('[data-testid="cancel-booking-btn"]');
    await cancelBtns.nth(index).click();
  }

  async isBookingCardVisible(): Promise<boolean> {
    return this.bookingCards.first().isVisible();
  }

  async getPageTitle(): Promise<string> {
    return this.page.title();
  }

  async getMainHeading(): Promise<Locator> {
    return this.mainHeading;
  }

  async getBookingCardDetails(index: number): Promise<{
    reference: string;
    statusBadge: string;
    eventName: string;
    date: string;
    ticketCount: string;
    venue: string;
    bookedDate: string;
    totalPrice: string;
  }> {
    const card = this.bookingCards.nth(index);
    return {
      reference: (await card.locator('[data-testid="booking-id"]').textContent() ?? '').replace(/^#/, '').trim(),
      statusBadge: (await card.locator('[class*="bg-emerald"]').textContent() ?? '').trim(),
      eventName: (await card.locator('h3').textContent() ?? '').trim(),
      date: (await card.locator('span:has-text("📅")').textContent() ?? '').replace('📅', '').trim(),
      ticketCount: (await card.locator('span:has-text("🎫")').textContent() ?? '').replace('🎫', '').trim(),
      venue: (await card.locator('span:has-text("📍")').textContent() ?? '').replace('📍', '').trim(),
      bookedDate: (await card.locator('span:has-text("🗓")').textContent() ?? '').replace('🗓', '').trim(),
      totalPrice: (await card.locator('p.font-bold').textContent() ?? '').trim(),
    };
  }
}