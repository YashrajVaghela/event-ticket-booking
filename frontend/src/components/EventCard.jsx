import { formatDayAndTime, formatPrice, hasStarted, CATEGORY_STYLES } from '../utils/format';

// One event, shown like a poster, with a Book button.
export default function EventCard({ event, onBook }) {
  const soldOut = event.seatsAvailable === 0;
  const started = hasStarted(event);
  const fewLeft = event.seatsAvailable > 0 && event.seatsAvailable <= 10;
  const style = CATEGORY_STYLES[event.category];
  const date = new Date(event.date);

  // The button text explains why booking is not possible.
  let buttonText = 'Book now';
  if (started) {
    buttonText = 'Started';
  } else if (soldOut) {
    buttonText = 'Sold out';
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 transition duration-300 hover:-translate-y-1 hover:shadow-xl">
      {/* The "poster": a colour gradient with a big emoji and the date. */}
      <div className={'relative h-40 bg-gradient-to-br ' + style.gradient}>
        <span className="absolute inset-0 flex items-center justify-center text-7xl transition duration-300 group-hover:scale-110">
          {style.emoji}
        </span>
        <div className="absolute top-3 left-3 rounded-xl bg-white px-3 py-1.5 text-center shadow">
          <p className="text-lg leading-none font-extrabold text-slate-900">{date.getDate()}</p>
          <p className="text-xs font-semibold text-pink-600 uppercase">
            {date.toLocaleString('en-IN', { month: 'short' })}
          </p>
        </div>
        <span className="absolute top-3 right-3 rounded-full bg-black/30 px-3 py-1 text-xs font-semibold text-white capitalize backdrop-blur">
          {event.category}
        </span>
        {soldOut && (
          <span className="absolute inset-x-0 bottom-0 bg-black/60 py-1.5 text-center text-xs font-bold tracking-widest text-white uppercase">
            Sold out
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-lg font-bold text-slate-900">{event.name}</h3>
        <p className="mt-0.5 line-clamp-1 text-sm text-slate-500">📍 {event.venue}</p>
        <p className="text-sm text-slate-500">🕒 {formatDayAndTime(event.date)}</p>

        <div className="mt-4 flex items-end justify-between">
          <div>
            <p className="text-lg font-extrabold text-slate-900">{formatPrice(event.price)}</p>
            {fewLeft && <p className="text-xs font-semibold text-orange-600">Only {event.seatsAvailable} left!</p>}
            {!fewLeft && !soldOut && <p className="text-xs text-slate-400">{event.seatsAvailable} seats left</p>}
          </div>
          <button
            onClick={() => onBook(event)}
            disabled={soldOut || started}
            className="rounded-xl bg-gradient-to-r from-pink-500 to-orange-400 px-5 py-2 text-sm font-semibold text-white shadow-md shadow-pink-200 hover:brightness-105 disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-300 disabled:shadow-none"
          >
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}
