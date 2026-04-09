const { expect } = require('@playwright/test');
const { SELECTORS } = require('../pages/checkoutpage');
const user = require('../fixtures/user.json');

const DEMO_SESSION_URL =
  'https://checkout.stripe.dev/api/checkout?country=us&oneTimePriceEnabled=true';

/**
 * Fetches a fresh Stripe Checkout demo session and navigates to the checkout page.
 * Relies on the DEMO_SESSION_URL constant defined above.
 */
async function visitCheckout(page) {
  const response = await page.request.get(DEMO_SESSION_URL);
  expect(response.ok()).toBeTruthy();
  const body = await response.json();
  await page.goto(body.url);
}

/**
 * Fills in all checkout form fields using fixture data and submits the form.
 * Asserts that the button transitions to "Processing" after submission.
 */
async function fillCheckout(page) {
  const expiryYear = (new Date().getFullYear() + 10).toString().slice(-2);
  await expect(page.locator(SELECTORS.email)).toBeVisible();
  await page.locator(SELECTORS.email).fill(user.email);
  await expect(page.locator(SELECTORS.cardNumber)).toBeVisible();
  await page.locator(SELECTORS.cardNumber).fill(user.cardNumber);
  await expect(page.locator(SELECTORS.cardExpiry)).toBeVisible();
  await page.locator(SELECTORS.cardExpiry).fill(`12${expiryYear}`);
  await expect(page.locator(SELECTORS.cardCvc)).toBeVisible();
  await page.locator(SELECTORS.cardCvc).fill(user.cvc);
  await expect(page.locator(SELECTORS.billingName)).toBeVisible();
  await page.locator(SELECTORS.billingName).fill(user.name);
  // Country must be selected before the postal code input is rendered
  await page.locator(SELECTORS.billingCountry).selectOption('US');
  await expect(page.locator(SELECTORS.postalCode)).toBeVisible();
  await page.locator(SELECTORS.postalCode).fill(user.postalCode);
  await expect(page.locator(SELECTORS.submitEnabled)).toBeVisible();
  await page.locator(SELECTORS.submitButton).click();
  await expect(page.locator(SELECTORS.submitButton)).toContainText('Processing');
}

module.exports = { visitCheckout, fillCheckout };
