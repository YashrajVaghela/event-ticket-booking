import { useEffect, useState } from 'react';
import client, { getErrorMessage } from '../api/client';
import { Loading, ErrorMessage, SuccessMessage, EmptyState } from '../components/Status';
import { formatDate, formatPrice, hasStarted } from '../utils/format';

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
        <h1 className="text-2xl font-bold text-slate-900">My bookings</h1>
        <p className="text-sm text-slate-500">Your bookings, newest first.</p>
      </div>

      <SuccessMessage message={success} />
      <ErrorMessage message={error} />

      {loading && <Loading text="Loading your bookings..." />}

      {!loading && bookings.length === 0 && !error && (
        <EmptyState text="You have no bookings yet." />
      )}

      {!loading && bookings.length > 0 && (
        <div className="space-y-3">
          {bookings.map((booking) => (
            <div key={booking._id} className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-slate-900">
                    {booking.event ? booking.event.name : 'Event removed'}
                  </h3>
                  <span className={
                    'rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ' +
                    (booking.status === 'confirmed' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600')
                  }>
                    {booking.status}
                  </span>
                </div>
                {booking.event && (
                  <p className="text-sm text-slate-500">{formatDate(booking.event.date)} · {booking.event.venue}</p>
                )}
                <p className="text-sm text-slate-500">
                  {booking.tickets} ticket(s) · {formatPrice(booking.totalPrice)} · booked on {formatDate(booking.bookedAt)}
                </p>
              </div>

              {canCancel(booking) && (
                <button
                  onClick={() => handleCancel(booking)}
                  disabled={cancellingId === booking._id}
                  className="rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  {cancellingId === booking._id ? 'Cancelling...' : 'Cancel booking'}
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
