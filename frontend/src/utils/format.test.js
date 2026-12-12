import { formatPrice, hasStarted, toDateTimeInput } from './format';

describe('formatPrice', () => {
  it('shows a price in rupees with commas', () => {
    expect(formatPrice(1500)).toBe('₹1,500');
  });

  it('shows "Free" for a price of 0', () => {
    expect(formatPrice(0)).toBe('Free');
  });
});

describe('hasStarted', () => {
  it('is true for an event in the past', () => {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    expect(hasStarted({ date: yesterday })).toBe(true);
  });

  it('is false for an event in the future', () => {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    expect(hasStarted({ date: tomorrow })).toBe(false);
  });
});

describe('toDateTimeInput', () => {
  it('gives the local date and time in the shape the date input needs', () => {
    const date = new Date(2026, 11, 20, 18, 30); // 20 Dec 2026, 6:30 pm local time
    expect(toDateTimeInput(date)).toBe('2026-12-20T18:30');
  });
});
