const { test, expect } = require('@playwright/test');
const { visitCheckout, fillCheckout } = require('../support/index');
const paymentMethodFixture = require('../fixtures/payment-method-response.json');
const confirmFailFixture = require('../fixtures/confirm-fail-response.json');

test.describe('Checkout - Payment Decline', () => {
  test.beforeEach(async ({ page }) => {
    await visitCheckout(page);
  });

  test('displays a card declined error when the payment is rejected', async ({ page }) => {
    await page.route('https://api.stripe.com/v1/payment_methods', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify(paymentMethodFixture),
      });
    });

    await page.route('https://api.stripe.com/v1/payment_pages/*/confirm', async (route) => {
      await route.fulfill({
        status: 402,
        contentType: 'application/json',
        body: JSON.stringify(confirmFailFixture),
      });
    });

    await fillCheckout(page);

    await expect(page.getByText('Your card was declined. Please try a different card')).toBeVisible();
  });
});
