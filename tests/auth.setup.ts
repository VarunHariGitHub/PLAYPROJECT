import { test as setup, expect } from '@playwright/test';
import { RegistrationPage } from '../pages/RegistrationPage';
import { LoginPage } from '../pages/LoginPage';

const AUTH_FILE = '.auth/user.json';
const API_BASE = 'https://api.eventhub.rahulshettyacademy.com/api';

/**
 * Global auth setup: register a fresh user (unique email), create bookings,
 * and persist the authenticated browser state so every test project reuses it.
 */
setup('authenticate — register, book events, and save session', async ({ page }) => {
  // Guarantee uniqueness across runs
  const testEmail = `pwtester_${Date.now()}@test.com`;
  const testPassword = 'Test@1234';

  // 1 — Try to register a brand-new account
  const registerPage = new RegistrationPage(page);
  await registerPage.navigate();
  await registerPage.expectPageOpened();

  await registerPage.register(testEmail, testPassword);

  // 2 — Verify we received an auth token
  const token = await page.evaluate(() => localStorage.getItem('eventhub_token'));
  expect(token).toBeTruthy();

  console.log(`[auth.setup] Registered test user: ${testEmail}`);

  // 3 — Create bookings via API so the user has event data for tests
  // The API requires the same token stored in localStorage
  const customers = [
    { name: 'Alice Johnson', email: testEmail, phone: '+91 98765 43210' },
    { name: 'Bob Smith', email: testEmail, phone: '+91 98765 43211' },
  ];

  // Use different events to get varied booking data
  // Event 1: World Tech Summit, Event 2: Hollywood Monsoon Night, Event 3: Dilli Diwali Mela
  const eventIds = [1, 3];

  for (let i = 0; i < eventIds.length; i++) {
    const customer = customers[i % customers.length];
    const res = await page.request.post(`${API_BASE}/bookings`, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      data: {
        eventId: eventIds[i],
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone,
        quantity: 1,
      },
    });

    const body = await res.json();
    expect(res.status()).toBe(201);
    expect(body.success).toBe(true);
    console.log(`[auth.setup] Booking #${i + 1} created: ${body.data.bookingRef}`);
  }

  // 4 — Persist storage state so downstream projects start authenticated
  await page.context().storageState({ path: AUTH_FILE });
  console.log(`[auth.setup] Storage state saved to ${AUTH_FILE}`);
});
