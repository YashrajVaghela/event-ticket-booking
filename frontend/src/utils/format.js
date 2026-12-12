// Small helpers to show dates and prices nicely.

// "20 Dec 2026, 6:00 pm"
export function formatDate(date) {
  return new Date(date).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// "Sat, 6:00 pm"
export function formatDayAndTime(date) {
  return new Date(date).toLocaleString('en-IN', {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

// "₹1,500", or "Free" for 0.
export function formatPrice(price) {
  if (Number(price) === 0) {
    return 'Free';
  }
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

// How each category looks: a colour gradient for the "poster" and an emoji.
export const CATEGORY_STYLES = {
  concert: { gradient: 'from-fuchsia-600 via-pink-500 to-orange-400', emoji: '🎸' },
  conference: { gradient: 'from-indigo-700 via-blue-600 to-cyan-400', emoji: '🎤' },
  sports: { gradient: 'from-emerald-600 via-teal-500 to-lime-400', emoji: '🏏' },
  theatre: { gradient: 'from-amber-600 via-orange-500 to-rose-500', emoji: '🎭' },
};
