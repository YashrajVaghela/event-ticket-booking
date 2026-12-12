// Small helpers to show dates and prices nicely.

// "20 Dec 2026, 6:00 pm"
export function formatDate(date) {
  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// "₹1,500"
export function formatPrice(price) {
  return '₹' + Number(price).toLocaleString('en-IN');
}

// True if the event's start time is now or in the past.
export function hasStarted(event) {
  return new Date(event.date) <= new Date();
}

// A date as "YYYY-MM-DDTHH:mm" in local time, for <input type="datetime-local">.
export function toDateTimeInput(date) {
  const d = new Date(date);
  const offsetInMs = d.getTimezoneOffset() * 60 * 1000;
  return new Date(d.getTime() - offsetInMs).toISOString().slice(0, 16);
}

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

// Tailwind colours for each category badge.
export const CATEGORY_COLORS = {
  concert: 'bg-pink-100 text-pink-700',
  conference: 'bg-sky-100 text-sky-700',
  sports: 'bg-emerald-100 text-emerald-700',
  theatre: 'bg-amber-100 text-amber-700',
};
