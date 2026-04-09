const { test, expect } = require('@playwright/test');
const { visitCheckout, fillCheckout } = require('../support/index');
const paymentMethodFixture = require('../fixtures/payment-method-response.json');
const confirmAuthFixture = require('../fixtures/confirm-auth-response.json');

test.describe('Checkout - 3D Secure Authentication Failure', () => {
  test.beforeEach(async ({ page }) => {
    await visitCheckout(page);
  });

  test('displays an authentication failure message when 3D Secure verification cannot be completed', async ({ page }) => {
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
        body: JSON.stringify(confirmAuthFixture),
      });
    });

    await fillCheckout(page);

    await expect(
      page.getByText(
        'We are unable to authenticate your payment method. Please choose a different payment method and try again.'
      )
    ).toBeVisible();
  });
});
