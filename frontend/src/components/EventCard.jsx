import { formatDate, formatPrice, hasStarted, CATEGORY_COLORS } from '../utils/format';

// One event in the list, with a Book button.
export default function EventCard({ event, onBook }) {
  const soldOut = event.seatsAvailable === 0;
  const started = hasStarted(event);

  // The button text explains why booking is not possible.
  let buttonText = 'Book tickets';
  if (started) {
    buttonText = 'Already started';
  } else if (soldOut) {
    buttonText = 'Sold out';
  }

  return (
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-2">
        <span className={'rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ' + CATEGORY_COLORS[event.category]}>
          {event.category}
        </span>
        <span className="text-xs text-slate-400">{event.code}</span>
      </div>

      <h3 className="mt-3 text-lg font-semibold text-slate-900">{event.name}</h3>
      <p className="mt-1 text-sm text-slate-500">📍 {event.venue}</p>
      <p className="text-sm text-slate-500">🗓️ {formatDate(event.date)}</p>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <p className="text-xl font-bold text-slate-900">{formatPrice(event.price)}</p>
          <p className={'text-xs ' + (soldOut ? 'text-red-600' : 'text-slate-500')}>
            {soldOut ? 'No seats left' : event.seatsAvailable + ' seats left'}
          </p>
        </div>
        <button
          onClick={() => onBook(event)}
          disabled={soldOut || started}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {buttonText}
        </button>
      </div>
    </div>
  );
}
