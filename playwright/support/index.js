const { visitCheckout, fillCheckout } = require('./commands');

// Suppress known third-party exceptions that don't affect test outcomes.
// Playwright does not fail tests on uncaught page errors by default.
// If stricter error handling is needed, attach a listener in the test:
//   page.on('pageerror', (err) => { ... });
//
// Known errors that would be filtered (equivalent to Cypress behaviour):
//   - 'ResizeObserver loop limit exceeded'
//   - 'ResizeObserver loop completed with undelivered notifications'
//   - "expressCheckout Element didn't mount normally"
//   - 'Error fetching https://r.stripe.com/b'

module.exports = { visitCheckout, fillCheckout };
