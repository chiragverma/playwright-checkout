const { test, expect } = require('@playwright/test');
const { visitCheckout, fillCheckout } = require('../support/index');
const { SELECTORS } = require('../pages/checkoutpage');
const paymentMethodFixture = require('../fixtures/payment-method-response.json');

test.describe('Checkout - Server Error', () => {
  test.beforeEach(async ({ page }) => {
    await visitCheckout(page);
  });

  test('does not show the success icon when the payment confirmation returns a 500', async ({ page }) => {
    await page.route('https://api.stripe.com/v1/payment_methods', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(paymentMethodFixture),
      });
    });

    await page.route('https://api.stripe.com/v1/payment_pages/*/confirm', async (route) => {
      await route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: { type: 'api_error', message: 'An error occurred while processing your card.' } }),
      });
    });

    await fillCheckout(page);

    await expect(page.locator(SELECTORS.successIcon)).not.toBeAttached();
    await expect(page.locator(SELECTORS.submitButton)).toBeVisible();
  });
});
