import { useState } from 'react';
import client, { getErrorMessage } from '../api/client';
import { formatDate, formatPrice, CATEGORY_STYLES } from '../utils/format';
import { ErrorMessage } from './Status';
import { buttonClass } from './AuthCard';

// The most tickets one person can pick at a time.
const MAX_PER_BOOKING = 10;

// A pop-up box to choose how many tickets to book.
export default function BookingModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // You can pick up to 10 tickets, but never more than the seats left.
  const maxTickets = Math.min(MAX_PER_BOOKING, event.seatsAvailable);
  const style = CATEGORY_STYLES[event.category];

  async function handleBook() {
    setError('');
    setLoading(true);
    try {
      await client.post('/events/' + event._id + '/book', { tickets: tickets });
      onBooked(tickets + ' ticket(s) booked for ' + event.name + '. Enjoy the show! 🎉');
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    // The dark background. Clicking it closes the box.
    <div onClick={onClose} className="fixed inset-0 z-30 flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4">
      {/* stopPropagation: a click inside the box must not close it */}
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className={'flex items-center gap-4 bg-gradient-to-br p-5 text-white ' + style.gradient}>
          <span className="text-5xl">{style.emoji}</span>
          <div>
            <h2 className="text-lg font-bold">{event.name}</h2>
            <p className="text-sm text-white/85">{formatDate(event.date)}</p>
            <p className="text-sm text-white/85">{event.venue}</p>
          </div>
        </div>

        <div className="space-y-5 p-6">
          <ErrorMessage message={error} />

          <div>
            <p className="text-center text-sm font-medium text-slate-500">How many tickets?</p>
            {/* The stepper: minus button, number, plus button. */}
            <div className="mt-3 flex items-center justify-center gap-6">
              <button
                onClick={() => setTickets(tickets - 1)}
                disabled={tickets <= 1}
                className="h-12 w-12 rounded-full border-2 border-slate-200 text-2xl font-bold text-slate-700 hover:border-pink-400 disabled:opacity-30"
              >
                −
              </button>
              <span className="w-12 text-center text-4xl font-extrabold text-slate-900">{tickets}</span>
              <button
                onClick={() => setTickets(tickets + 1)}
                disabled={tickets >= maxTickets}
                className="h-12 w-12 rounded-full border-2 border-slate-200 text-2xl font-bold text-slate-700 hover:border-pink-400 disabled:opacity-30"
              >
                +
              </button>
            </div>
            <p className="mt-2 text-center text-xs text-slate-400">
              {event.seatsAvailable} seats left · up to {maxTickets} per booking
            </p>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3">
            <span className="text-sm text-slate-500">
              {tickets} × {formatPrice(event.price)}
            </span>
            <span className="text-xl font-extrabold text-slate-900">{formatPrice(event.price * tickets)}</span>
          </div>

          <div className="flex gap-3">
            <button onClick={onClose} className="flex-1 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50">
              Not now
            </button>
            <button onClick={handleBook} disabled={loading} className={buttonClass + ' flex-1'}>
              {loading ? 'Booking...' : 'Confirm booking'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
