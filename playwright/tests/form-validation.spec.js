const { test, expect } = require('@playwright/test');
const { visitCheckout } = require('../support/index');
const { CheckoutPage, SELECTORS } = require('../pages/checkoutpage');

test.describe('Checkout - Form Validation', () => {
  test.beforeEach(async ({ page }) => {
    await visitCheckout(page);
  });

  test('shows "Required" errors for all mandatory fields when submitted empty', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.verifyRequiredFields();
    await checkoutPage.verifyRequiredFieldsAfterEmail();
    await checkoutPage.verifyRequiredFieldsAfterCard();
    await checkoutPage.verifyNoRequiredFields();
  });

  test('shows inline errors for invalid field inputs and clears them when corrected', async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    await checkoutPage.validateEmail();
    await checkoutPage.validateCardNumber();
    await checkoutPage.validateCardExpiry();
    await checkoutPage.validateCardCvc();
    await checkoutPage.validatePostalCode();
  });

  test('keeps the submit button disabled until all required fields are valid', async ({ page }) => {
    await expect(page.locator(SELECTORS.submitDisabled)).toBeAttached();

    // Select country first so the postal code field is required throughout
    await page.locator(SELECTORS.billingCountry).selectOption('US');
    await expect(page.locator(SELECTORS.submitDisabled)).toBeAttached();

    await page.locator(SELECTORS.email).fill('test@example.com');
    await expect(page.locator(SELECTORS.submitDisabled)).toBeAttached();

    await page.locator(SELECTORS.cardNumber).fill('4242424242424242');
    await expect(page.locator(SELECTORS.submitDisabled)).toBeAttached();

    await page.locator(SELECTORS.cardExpiry).fill('1128');
    await expect(page.locator(SELECTORS.submitDisabled)).toBeAttached();

    await page.locator(SELECTORS.cardCvc).fill('424');
    await expect(page.locator(SELECTORS.submitDisabled)).toBeAttached();

    await page.locator(SELECTORS.billingName).fill('Test User');
    await expect(page.locator(SELECTORS.submitDisabled)).toBeAttached();

    await page.locator(SELECTORS.postalCode).fill('94043');
    await expect(page.locator(SELECTORS.submitEnabled)).toBeAttached();
  });
});
