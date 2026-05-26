import { Page, Locator, expect } from '@playwright/test';

export class BookingDetailsPage {
  readonly page: Page;

  // Breadcrumb
  readonly breadcrumb: Locator;

  // Header
  readonly bookingRef: Locator;
  readonly statusBadge: Locator;
  readonly eventNameHeader: Locator;
  readonly cancelBookingBtn: Locator;

  // Event Details
  readonly eventDetailsSection: Locator;
  readonly eventName: Locator;
  readonly eventCategory: Locator;
  readonly eventDate: Locator;
  readonly eventVenue: Locator;
  readonly eventCity: Locator;

  // Customer Details
  readonly customerSection: Locator;
  readonly customerName: Locator;
  readonly customerEmail: Locator;
  readonly customerPhone: Locator;

  // Payment Summary
  readonly paymentSection: Locator;
  readonly ticketsCount: Locator;
  readonly pricePerTicket: Locator;
  readonly totalPaid: Locator;

  // Refund Section
  readonly refundSection: Locator;
  readonly checkRefundLink: Locator;
  readonly refundLoading: Locator;
  readonly refundResult: Locator;

  // Booking Information
  readonly bookingInfoSection: Locator;

  // Navigation
  readonly backToMyBookingsLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Breadcrumb — nav with "My Bookings" link
    this.breadcrumb = page.locator('nav a[href="/bookings"]');

    // Header — booking ref has font-mono class in header area
    // The header ref is inside the flex container before the event h1
    this.bookingRef = page.locator('.font-mono.font-bold').first();
    // Status badge has bg-emerald classes
    this.statusBadge = page.locator('[class*="bg-emerald"]').first();
    // Event name header is the h1
    this.eventNameHeader = page.getByRole('heading', { level: 1 });
    this.cancelBookingBtn = page.getByRole('button', { name: 'Cancel Booking' });

    // Sections are identified by their h2 heading titles — find the parent section card
    const sectionCard = (title: string) =>
      page.locator('h2:has-text("' + title + '")').locator('xpath=ancestor::div[contains(@class, "rounded-2xl")]');
    const fieldInSection = (sectionTitle: string, label: string) =>
      sectionCard(sectionTitle).locator('.flex:has(span:text-is("' + label + '")) span.font-medium');

    // Event Details section
    this.eventDetailsSection = sectionCard('Event Details');
    this.eventName = fieldInSection('Event Details', 'Event');
    this.eventCategory = fieldInSection('Event Details', 'Category');
    this.eventDate = fieldInSection('Event Details', 'Date');
    this.eventVenue = fieldInSection('Event Details', 'Venue');
    this.eventCity = fieldInSection('Event Details', 'City');

    // Customer Details section
    this.customerSection = sectionCard('Customer Details');
    this.customerName = fieldInSection('Customer Details', 'Name');
    this.customerEmail = fieldInSection('Customer Details', 'Email');
    this.customerPhone = fieldInSection('Customer Details', 'Phone');

    // Payment Summary section
    this.paymentSection = sectionCard('Payment Summary');
    this.ticketsCount = fieldInSection('Payment Summary', 'Tickets');
    this.pricePerTicket = fieldInSection('Payment Summary', 'Price per ticket');
    this.totalPaid = sectionCard('Payment Summary').locator('.flex .font-bold.text-indigo-700');

    // Refund section
    this.refundSection = sectionCard('Refund');
    this.checkRefundLink = page.locator('[data-testid="check-refund-btn"]');
    this.refundLoading = page.locator('[data-testid="refund-spinner"]');
    this.refundResult = page.locator('[data-testid="refund-result"]');

    // Booking Information section
    this.bookingInfoSection = sectionCard('Booking Information');

    // Navigation — "← Back to My Bookings" button inside a link
    this.backToMyBookingsLink = page.getByRole('link', { name: /Back to My Bookings/i });
  }

  async navigate(id: string): Promise<void> {
    await this.page.goto(`/bookings/${id}`);
  }

  async expectPageOpened(): Promise<void> {
    await expect(this.page).toHaveURL(/\/bookings\/\w+/);
  }

  async getEventDetails(): Promise<{
    name: Locator;
    category: Locator;
    date: Locator;
    venue: Locator;
    city: Locator;
  }> {
    return {
      name: this.eventName,
      category: this.eventCategory,
      date: this.eventDate,
      venue: this.eventVenue,
      city: this.eventCity,
    };
  }

  async getCustomerDetails(): Promise<{
    name: Locator;
    email: Locator;
    phone: Locator;
  }> {
    return {
      name: this.customerName,
      email: this.customerEmail,
      phone: this.customerPhone,
    };
  }

  async getPaymentSummary(): Promise<{
    ticketsCount: Locator;
    pricePerTicket: Locator;
    totalPaid: Locator;
  }> {
    return {
      ticketsCount: this.ticketsCount,
      pricePerTicket: this.pricePerTicket,
      totalPaid: this.totalPaid,
    };
  }

  async checkRefundEligibility(): Promise<void> {
    await this.checkRefundLink.click();
  }

  async isRefundLoading(): Promise<boolean> {
    return this.refundLoading.isVisible();
  }

  async getRefundResult(): Promise<string> {
    return (await this.refundResult.textContent()) ?? '';
  }

  async clickCancelBooking(): Promise<void> {
    await this.cancelBookingBtn.click();
  }

  async clickBackToMyBookings(): Promise<void> {
    await this.backToMyBookingsLink.click();
    await expect(this.page).toHaveURL(/\/bookings/);
  }
}