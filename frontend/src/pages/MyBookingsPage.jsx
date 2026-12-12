import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import client, { getErrorMessage } from '../api/client';
import { Loading, ErrorMessage, SuccessMessage } from '../components/Status';
import { formatDate, formatPrice, hasStarted, CATEGORY_STYLES } from '../utils/format';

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
        <h1 className="text-3xl font-extrabold text-slate-900">My tickets</h1>
        <p className="text-sm text-slate-500">All your bookings, newest first.</p>
      </div>

      <SuccessMessage message={success} />
      <ErrorMessage message={error} />

      {loading && <Loading text="Loading your tickets..." />}

      {!loading && bookings.length === 0 && !error && (
        <div className="rounded-3xl bg-white py-16 text-center shadow-sm ring-1 ring-slate-200">
          <p className="text-5xl">🎟️</p>
          <p className="mt-3 font-semibold text-slate-700">No tickets yet</p>
          <Link to="/" className="mt-4 inline-block rounded-xl bg-gradient-to-r from-pink-500 to-orange-400 px-5 py-2.5 text-sm font-semibold text-white">
            Explore events
          </Link>
        </div>
      )}

      {!loading && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const event = booking.event; // null if the event was deleted
            const style = event ? CATEGORY_STYLES[event.category] : null;
            const cancelled = booking.status === 'cancelled';

            return (
              // A ticket: colour stub on the left, details on the right.
              <div key={booking._id} className={'flex overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 ' + (cancelled ? 'opacity-60' : '')}>
                <div className={'flex w-24 shrink-0 flex-col items-center justify-center bg-gradient-to-br text-white sm:w-32 ' + (style ? style.gradient : 'from-slate-400 to-slate-500')}>
                  <span className="text-4xl">{style ? style.emoji : '❔'}</span>
                  <span className="mt-1 text-xs font-bold tracking-wider uppercase">{booking.tickets} ticket{booking.tickets > 1 ? 's' : ''}</span>
                </div>

                <div className="flex flex-1 flex-col gap-3 border-l-2 border-dashed border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-900">{event ? event.name : 'Event removed'}</h3>
                      <span className={'rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ' + (cancelled ? 'bg-slate-200 text-slate-600' : 'bg-emerald-100 text-emerald-700')}>
                        {booking.status}
                      </span>
                    </div>
                    {event && <p className="text-sm text-slate-500">🗓️ {formatDate(event.date)} · 📍 {event.venue}</p>}
                    <p className="text-sm text-slate-500">
                      Paid <span className="font-semibold text-slate-800">{formatPrice(booking.totalPrice)}</span> · booked {formatDate(booking.bookedAt)}
                    </p>
                  </div>

                  {canCancel(booking) && (
                    <button
                      onClick={() => handleCancel(booking)}
                      disabled={cancellingId === booking._id}
                      className="rounded-xl border border-red-200 px-4 py-2 text-sm font-semibold whitespace-nowrap text-red-600 hover:bg-red-50 disabled:opacity-50"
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
