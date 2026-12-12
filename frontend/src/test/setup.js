import * as matchers from '@testing-library/jest-dom/matchers';

// Adds checks like expect(button).toBeDisabled() to the tests.
// "expect" here is the same global one the tests use (globals: true in vite.config.js).
expect.extend(matchers);
