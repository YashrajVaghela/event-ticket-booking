import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Ticket } from 'lucide-react';
import client, { getErrorMessage } from '../api/client';
import { Loading, ErrorMessage, SuccessMessage } from '../components/Status';
import { buttonClass } from '../components/ui';
import { formatDate, formatPrice, hasStarted } from '../utils/format';
import { eventPhoto, categoryPhoto } from '../utils/categories';

// Cancel is allowed only for a confirmed booking whose event has not started.
function canCancel(booking) {
  return booking.status === 'confirmed' && booking.event !== null && !hasStarted(booking.event);
}

export default function MyBookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [cancellingId, setCancellingId] = useState(null); // booking being cancelled now

  async function loadBookings() {
    setLoading(true);
    try {
      const response = await client.get('/bookings/me');
      setBookings(response.data.bookings);
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setLoading(false);
  }

  useEffect(() => {
    loadBookings();
  }, []);

  async function handleCancel(booking) {
    const sure = window.confirm('Cancel this booking of ' + booking.tickets + ' ticket(s)?');
    if (!sure) {
      return;
    }
    setError('');
    setSuccess('');
    setCancellingId(booking._id);
    try {
      await client.post('/bookings/' + booking._id + '/cancel');
      setSuccess('Booking cancelled. The tickets were given back.');
      await loadBookings();
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setCancellingId(null);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold">My tickets</h1>
        <p className="text-sm text-slate-400">All your bookings, newest first.</p>
      </div>

      <SuccessMessage message={success} />
      <ErrorMessage message={error} />

      {loading && <Loading text="Loading your tickets..." />}

      {!loading && bookings.length === 0 && !error && (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/15 py-16 text-center">
          <Ticket size={44} className="text-pink-400" />
          <p className="mt-3 font-semibold">No tickets yet</p>
          <p className="text-sm text-slate-400">Your booked events will show up here.</p>
          <Link to="/" className={buttonClass + ' mt-5'}>Explore events</Link>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const event = booking.event; // null if the event was deleted
            const cancelled = booking.status === 'cancelled';

            return (
              // A ticket: photo stub on the left, a dashed tear line, details on the right.
              <div key={booking._id} className={'flex overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] ' + (cancelled ? 'opacity-50' : '')}>
                <div className="relative w-28 shrink-0 sm:w-40">
                  {event && <img src={eventPhoto(event, 300)} onError={(e) => { e.currentTarget.src = categoryPhoto(event, 300); }} alt={event.name} className="h-full w-full object-cover" />}
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/55">
                    <span className="text-3xl font-extrabold">{booking.tickets}</span>
                    <span className="text-xs font-semibold tracking-widest uppercase">
                      ticket{booking.tickets > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-3 border-l-2 border-dashed border-white/15 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold">{event ? event.name : 'Event removed'}</h3>
                      <span className={'rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ' + (cancelled ? 'bg-white/10 text-slate-300' : 'bg-emerald-500/15 text-emerald-300')}>
                        {booking.status}
                      </span>
                    </div>
                    {event && (
                      <>
                        <p className="flex items-center gap-1.5 text-sm text-slate-400"><CalendarDays size={14} /> {formatDate(event.date)}</p>
                        <p className="flex items-center gap-1.5 text-sm text-slate-400"><MapPin size={14} /> {event.venue}</p>
                      </>
                    )}
                    <p className="text-sm text-slate-400">
                      Paid <span className="font-semibold text-white">{formatPrice(booking.totalPrice)}</span> · booked {formatDate(booking.bookedAt)}
                    </p>
                  </div>

                  {canCancel(booking) && (
                    <button
                      onClick={() => handleCancel(booking)}
                      disabled={cancellingId === booking._id}
                      className="rounded-xl border border-red-500/40 px-4 py-2 text-sm font-semibold whitespace-nowrap text-red-300 hover:bg-red-500/10 disabled:opacity-50"
                    >
                      {cancellingId === booking._id ? 'Cancelling...' : 'Cancel booking'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
