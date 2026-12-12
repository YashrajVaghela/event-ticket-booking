import { useState } from 'react';
import client, { getErrorMessage } from '../api/client';
import { formatDate, formatPrice } from '../utils/format';
import { ErrorMessage } from './Status';
import { inputClass } from './AuthCard';

// A pop-up box that asks how many tickets to book.
export default function BookingModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleBook(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await client.post('/events/' + event._id + '/book', { tickets: Number(tickets) });
      onBooked(Number(tickets) + ' ticket(s) booked for ' + event.name + '.');
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    // The dark background. Clicking it closes the box.
    <div onClick={onClose} className="fixed inset-0 z-10 flex items-center justify-center bg-slate-900/50 p-4">
      {/* stopPropagation: a click inside the box must not close it */}
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-lg font-semibold text-slate-900">Book: {event.name}</h2>
        <p className="mt-1 text-sm text-slate-500">{formatDate(event.date)} · {event.venue}</p>

        <form onSubmit={handleBook} className="mt-5 space-y-4">
          <ErrorMessage message={error} />
          <label className="block">
            <span className="mb-1 block text-sm font-medium">
              How many tickets? ({event.seatsAvailable} left)
            </span>
            <input
              type="number"
              min="1"
              max={event.seatsAvailable}
              step="1"
              required
              value={tickets}
              onChange={(e) => setTickets(e.target.value)}
              className={inputClass}
            />
          </label>

          <p className="text-sm text-slate-600">
            Total: <span className="font-bold text-slate-900">{formatPrice(event.price * Number(tickets || 0))}</span>
          </p>

          <div className="flex gap-3">
            <button type="button" onClick={onClose} className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:bg-slate-300">
              {loading ? 'Booking...' : 'Confirm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
