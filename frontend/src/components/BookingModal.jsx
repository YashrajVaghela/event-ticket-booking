import { useState } from 'react';
import { Minus, Plus, X, CalendarDays, MapPin } from 'lucide-react';
import client, { getErrorMessage } from '../api/client';
import { formatDate, formatPrice } from '../utils/format';
import { eventPhoto, categoryPhoto } from '../utils/categories';
import { ErrorMessage } from './Status';
import { buttonClass, secondaryButtonClass } from './ui';

// The most tickets one person can pick at a time.
const MAX_PER_BOOKING = 10;

// A pop-up box to choose how many tickets to book.
export default function BookingModal({ event, onClose, onBooked }) {
  const [tickets, setTickets] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  // You can pick up to 10 tickets, but never more than the seats left.
  const maxTickets = Math.min(MAX_PER_BOOKING, event.seatsAvailable);

  async function handleBook() {
    setError('');
    setLoading(true);
    try {
      await client.post('/events/' + event._id + '/book', { tickets: tickets });
      onBooked(tickets + ' ticket(s) booked for ' + event.name + '. Enjoy the show!');
    } catch (err) {
      setError(getErrorMessage(err));
      setLoading(false);
    }
  }

  return (
    // The dark background. Clicking it closes the box.
    <div onClick={onClose} className="fixed inset-0 z-30 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-4">
      {/* stopPropagation: a click inside the box must not close it */}
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-md overflow-hidden rounded-t-3xl border border-white/10 bg-[#12121d] shadow-2xl sm:rounded-3xl">
        <div className="relative h-40">
          <img src={eventPhoto(event, 800)} onError={(e) => { e.currentTarget.src = categoryPhoto(event, 800); }} alt={event.name} className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12121d] via-[#12121d]/40 to-transparent" />
          <button onClick={onClose} title="Close" className="absolute top-3 right-3 rounded-full bg-black/50 p-1.5 hover:bg-black/70">
            <X size={18} />
          </button>
          <div className="absolute bottom-3 left-5 right-5">
            <h2 className="text-xl font-bold">{event.name}</h2>
          </div>
        </div>

        <div className="space-y-5 p-5 pt-2">
          <div className="space-y-1 text-sm text-slate-400">
            <p className="flex items-center gap-2"><CalendarDays size={15} /> {formatDate(event.date)}</p>
            <p className="flex items-center gap-2"><MapPin size={15} /> {event.venue}</p>
          </div>

          <ErrorMessage message={error} />

          {/* The stepper: minus button, number, plus button. */}
          <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-4">
            <div>
              <p className="font-semibold">Tickets</p>
              <p className="text-xs text-slate-400">{event.seatsAvailable} left · max {maxTickets} per booking</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setTickets(tickets - 1)}
                disabled={tickets <= 1}
                title="One less"
                className="rounded-full border border-white/15 p-2 hover:border-pink-400 disabled:opacity-30"
              >
                <Minus size={16} />
              </button>
              <span className="w-8 text-center text-2xl font-extrabold">{tickets}</span>
              <button
                onClick={() => setTickets(tickets + 1)}
                disabled={tickets >= maxTickets}
                title="One more"
                className="rounded-full border border-white/15 p-2 hover:border-pink-400 disabled:opacity-30"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-dashed border-white/15 pt-4">
            <span className="text-sm text-slate-400">{tickets} × {formatPrice(event.price)}</span>
            <span className="text-2xl font-extrabold">{formatPrice(event.price * tickets)}</span>
          </div>

          <div className="flex gap-3">
            <button onClick={onClose} className={secondaryButtonClass + ' flex-1'}>Not now</button>
            <button onClick={handleBook} disabled={loading} className={buttonClass + ' flex-1'}>
              {loading ? 'Booking...' : 'Confirm booking'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
