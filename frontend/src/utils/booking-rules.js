import { hasStarted } from './format';

// What the Book button on an event card shows, and if it can be clicked.
// The text explains why booking is not possible.
export function bookButton(event) {
  if (hasStarted(event)) {
    return { text: 'Started', disabled: true };
  }
  if (event.seatsAvailable === 0) {
    return { text: 'Sold out', disabled: true };
  }
  return { text: 'Book now', disabled: false };
}

// Cancel is allowed only for a confirmed booking whose event still exists and has not started.
// (The backend checks the same rules again.)
export function canCancel(booking) {
  return booking.status === 'confirmed' && booking.event !== null && !hasStarted(booking.event);
}
