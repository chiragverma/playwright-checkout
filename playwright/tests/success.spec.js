const { test, expect } = require('@playwright/test');
const { visitCheckout, fillCheckout } = require('../support/index');
const { SELECTORS } = require('../pages/checkoutpage');
const paymentMethodFixture = require('../fixtures/payment-method-response.json');
const confirmPassFixture = require('../fixtures/confirm-pass-response.json');

test.describe('Checkout - Payment Success', () => {
  test.beforeEach(async ({ page }) => {
    await visitCheckout(page);
  });

  test('displays the success icon after a valid payment is submitted', async ({ page }) => {
    await page.route('https://api.stripe.com/v1/payment_methods', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(paymentMethodFixture),
      });
    });

    await page.route('https://api.stripe.com/v1/payment_pages/*/confirm', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(confirmPassFixture),
      });
    });

    await fillCheckout(page);

    await expect(page.locator(SELECTORS.successIcon)).toBeVisible();
  });
});
