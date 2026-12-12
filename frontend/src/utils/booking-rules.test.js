import { bookButton, canCancel } from './booking-rules';

const DAY = 24 * 60 * 60 * 1000;
const tomorrow = new Date(Date.now() + DAY);
const yesterday = new Date(Date.now() - DAY);

describe('bookButton', () => {
  it('lets you book an upcoming event with seats left', () => {
    expect(bookButton({ date: tomorrow, seatsAvailable: 5 })).toEqual({ text: 'Book now', disabled: false });
  });

  it('says "Sold out" when no seats are left', () => {
    expect(bookButton({ date: tomorrow, seatsAvailable: 0 })).toEqual({ text: 'Sold out', disabled: true });
  });

  it('says "Started" for an event that has started, even with seats left', () => {
    expect(bookButton({ date: yesterday, seatsAvailable: 5 })).toEqual({ text: 'Started', disabled: true });
  });
});

describe('canCancel', () => {
  it('allows cancelling a confirmed booking before the event', () => {
    expect(canCancel({ status: 'confirmed', event: { date: tomorrow } })).toBe(true);
  });

  it('does not allow cancelling a booking twice', () => {
    expect(canCancel({ status: 'cancelled', event: { date: tomorrow } })).toBe(false);
  });

  it('does not allow cancelling after the event has started', () => {
    expect(canCancel({ status: 'confirmed', event: { date: yesterday } })).toBe(false);
  });

  it('does not allow cancelling when the event was removed', () => {
    expect(canCancel({ status: 'confirmed', event: null })).toBe(false);
  });
});
