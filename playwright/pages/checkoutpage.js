const { expect } = require('@playwright/test');

const futureExpiry = () => `12${(new Date().getFullYear() + 10).toString().slice(-2)}`;

const SELECTORS = {
  // Form fields
  email: '#email',
  cardNumber: '#cardNumber',
  cardExpiry: '#cardExpiry',
  cardCvc: '#cardCvc',
  billingName: '#billingName',
  // Country must be selected first; postal code input only renders after that
  billingCountry: '#billingCountry',
  postalCode: '#billingPostalCode',

  // Submit button states
  submitButton: '.SubmitButton',
  submitEnabled: '.SubmitButton--complete',
  submitDisabled: '.SubmitButton--incomplete',

  // Result indicators
  successIcon: '.SubmitButton-CheckmarkIcon--current',

  // Required-field error messages.
  // The card fieldset id contains a dynamic list of supported networks, so use
  // an attribute-starts-with selector instead of an exact id match.
  requiredEmail: '#required-email-fieldset',
  requiredCardDetails: '[id^="required-cardNumber-"]',
  requiredBillingName: '#required-billingName-fieldset',
};

/**
 * Page Object for the Stripe Checkout form.
 * Groups field-level validation actions and required-field message assertions.
 */
class CheckoutPage {
  constructor(page) {
    this.page = page;
  }

  async validateEmail() {
    await expect(this.page.locator(SELECTORS.email)).toHaveAttribute('aria-invalid', 'false');
    await this.page.locator(SELECTORS.email).clear();
    await this.page.locator(SELECTORS.email).fill('invalid@');
    await this.page.locator(SELECTORS.email).blur();
    await expect(this.page.locator(SELECTORS.email)).toHaveAttribute('aria-invalid', 'true');
    await this.page.locator(SELECTORS.email).clear();
    await this.page.locator(SELECTORS.email).fill('test@example.com');
    await this.page.locator(SELECTORS.email).blur();
    await expect(this.page.locator(SELECTORS.email)).toHaveAttribute('aria-invalid', 'false');
  }

  async validateCardNumber() {
    await expect(this.page.locator(SELECTORS.cardNumber)).toHaveAttribute('aria-invalid', 'false');
    await this.page.locator(SELECTORS.cardNumber).clear();
    await this.page.locator(SELECTORS.cardNumber).fill('1111111111111111');
    await expect(this.page.locator(SELECTORS.cardNumber)).toHaveAttribute('aria-invalid', 'true');
    await this.page.locator(SELECTORS.cardNumber).clear();
    await this.page.locator(SELECTORS.cardNumber).fill('4242424242424242');
    await expect(this.page.locator(SELECTORS.cardNumber)).toHaveAttribute('aria-invalid', 'false');
  }

  async validateCardExpiry() {
    await expect(this.page.locator(SELECTORS.cardExpiry)).toHaveAttribute('aria-invalid', 'false');
    await this.page.locator(SELECTORS.cardExpiry).clear();
    await this.page.locator(SELECTORS.cardExpiry).fill('1111');
    await expect(this.page.locator(SELECTORS.cardExpiry)).toHaveAttribute('aria-invalid', 'true');
    await this.page.locator(SELECTORS.cardExpiry).clear();
    await this.page.locator(SELECTORS.cardExpiry).fill(futureExpiry());
    await expect(this.page.locator(SELECTORS.cardExpiry)).toHaveAttribute('aria-invalid', 'false');
  }

  async validateCardCvc() {
    await expect(this.page.locator(SELECTORS.cardCvc)).toHaveAttribute('aria-invalid', 'false');
    await this.page.locator(SELECTORS.cardCvc).clear();
    await this.page.locator(SELECTORS.cardCvc).fill('12');
    await this.page.locator(SELECTORS.cardCvc).blur();
    await expect(this.page.locator(SELECTORS.cardCvc)).toHaveAttribute('aria-invalid', 'true');
    await this.page.locator(SELECTORS.cardCvc).clear();
    await this.page.locator(SELECTORS.cardCvc).fill('123');
    await this.page.locator(SELECTORS.cardCvc).blur();
    await expect(this.page.locator(SELECTORS.cardCvc)).toHaveAttribute('aria-invalid', 'false');
  }

  async validatePostalCode() {
    // Postal code input only renders after a country is selected
    await this.page.locator(SELECTORS.billingCountry).selectOption('US');
    await expect(this.page.locator(SELECTORS.postalCode)).toHaveAttribute('aria-invalid', 'false');
    await this.page.locator(SELECTORS.postalCode).clear();
    await this.page.locator(SELECTORS.postalCode).fill('12');
    await this.page.locator(SELECTORS.postalCode).blur();
    await expect(this.page.locator(SELECTORS.postalCode)).toHaveAttribute('aria-invalid', 'true');
    await this.page.locator(SELECTORS.postalCode).clear();
    await this.page.locator(SELECTORS.postalCode).fill('94043');
    await this.page.locator(SELECTORS.postalCode).blur();
    await expect(this.page.locator(SELECTORS.postalCode)).toHaveAttribute('aria-invalid', 'false');
  }

  /** Submits an empty form; all three required-field errors should appear. */
  async verifyRequiredFields() {
    await this.page.locator(SELECTORS.submitButton).click();
    await expect(this.page.locator(SELECTORS.requiredEmail)).toContainText('Required');
    await expect(this.page.locator(SELECTORS.requiredCardDetails)).toContainText('Required');
    await expect(this.page.locator(SELECTORS.requiredBillingName)).toContainText('Required');
  }

  /** Fills email; card and name required errors should remain. */
  async verifyRequiredFieldsAfterEmail() {
    await this.page.locator(SELECTORS.email).fill('test@example.com');
    await expect(this.page.locator(SELECTORS.requiredEmail)).not.toBeAttached();
    await expect(this.page.locator(SELECTORS.requiredCardDetails)).toContainText('Required');
    await expect(this.page.locator(SELECTORS.requiredBillingName)).toContainText('Required');
  }

  /** Fills card details; only the name required error should remain. */
  async verifyRequiredFieldsAfterCard() {
    await this.page.locator(SELECTORS.cardNumber).fill('4242424242424242');
    await this.page.locator(SELECTORS.cardExpiry).fill('1128');
    await this.page.locator(SELECTORS.cardCvc).fill('424');
    await expect(this.page.locator(SELECTORS.requiredCardDetails)).not.toBeAttached();
    await expect(this.page.locator(SELECTORS.requiredBillingName)).toContainText('Required');
  }

  /** Fills name; no required errors should remain. */
  async verifyNoRequiredFields() {
    await this.page.locator(SELECTORS.billingName).fill('Test User');
    await expect(this.page.locator(SELECTORS.requiredEmail)).not.toBeAttached();
    await expect(this.page.locator(SELECTORS.requiredCardDetails)).not.toBeAttached();
    await expect(this.page.locator(SELECTORS.requiredBillingName)).not.toBeAttached();
  }
}

module.exports = { SELECTORS, CheckoutPage };
