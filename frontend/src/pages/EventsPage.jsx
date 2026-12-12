import { useEffect, useState } from 'react';
import client, { getErrorMessage } from '../api/client';
import EventCard from '../components/EventCard';
import BookingModal from '../components/BookingModal';
import { Loading, ErrorMessage, SuccessMessage, EmptyState } from '../components/Status';
import { inputClass } from '../components/AuthCard';
import { CATEGORIES } from '../utils/format';

const EMPTY_FILTERS = {
  name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '',
};

// Turn the filter form into search parameters. Empty boxes are left out.
function toSearchParams(filters) {
  const params = {};
  if (filters.name) params.name = filters.name;
  if (filters.venue) params.venue = filters.venue;
  if (filters.category) params.category = filters.category;
  // "from" = start of that day, "to" = end of that day (local time).
  if (filters.from) params.from = new Date(filters.from + 'T00:00:00').toISOString();
  if (filters.to) params.to = new Date(filters.to + 'T23:59:59').toISOString();
  if (filters.minPrice) params.minPrice = filters.minPrice;
  if (filters.maxPrice) params.maxPrice = filters.maxPrice;
  return params;
}

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [eventToBook, setEventToBook] = useState(null); // the event in the pop-up, or null

  // Load events. With filters it uses the search URL.
  async function loadEvents(currentFilters) {
    setLoading(true);
    setError('');
    try {
      const params = toSearchParams(currentFilters);
      const hasFilters = Object.keys(params).length > 0;
      const url = hasFilters ? '/events/search' : '/events';
      const response = await client.get(url, { params: params });
      setEvents(response.data.events);
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setLoading(false);
  }

  // Load all upcoming events once, when the page opens.
  useEffect(() => {
    loadEvents(EMPTY_FILTERS);
  }, []);

  // Change one filter box. "e.target.name" is the box name, like "venue".
  function handleFilterChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  function handleSearch(e) {
    e.preventDefault();
    setSuccess('');
    loadEvents(filters);
  }

  function handleClear() {
    setFilters(EMPTY_FILTERS);
    loadEvents(EMPTY_FILTERS);
  }

  // Called by the pop-up after a good booking.
  function handleBooked(message) {
    setEventToBook(null);
    setSuccess(message);
    loadEvents(filters); // reload, so the seats left are up to date
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Upcoming events</h1>
        <p className="text-sm text-slate-500">Find an event and book your tickets.</p>
      </div>

      <form onSubmit={handleSearch} className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <input name="name" placeholder="Event name" value={filters.name} onChange={handleFilterChange} className={inputClass} />
        <input name="venue" placeholder="Venue" value={filters.venue} onChange={handleFilterChange} className={inputClass} />
        <select name="category" value={filters.category} onChange={handleFilterChange} className={inputClass + ' capitalize'}>
          <option value="">All categories</option>
          {CATEGORIES.map((category) => (
            <option key={category} value={category}>{category}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <input name="minPrice" type="number" min="0" placeholder="Min ₹" value={filters.minPrice} onChange={handleFilterChange} className={inputClass} />
          <input name="maxPrice" type="number" min="0" placeholder="Max ₹" value={filters.maxPrice} onChange={handleFilterChange} className={inputClass} />
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-500">
          From
          <input name="from" type="date" value={filters.from} onChange={handleFilterChange} className={inputClass} />
        </label>
        <label className="flex items-center gap-2 text-sm text-slate-500">
          To
          <input name="to" type="date" value={filters.to} onChange={handleFilterChange} className={inputClass} />
        </label>
        <div className="flex gap-2 lg:col-span-2">
          <button type="submit" className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700">
            Search
          </button>
          <button type="button" onClick={handleClear} className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium hover:bg-slate-100">
            Clear
          </button>
        </div>
      </form>

      <SuccessMessage message={success} />
      <ErrorMessage message={error} />

      {loading && <Loading text="Loading events..." />}

      {!loading && !error && events.length === 0 && (
        <EmptyState text="No upcoming events found." />
      )}

      {!loading && events.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event._id} event={event} onBook={setEventToBook} />
          ))}
        </div>
      )}

      {eventToBook && (
        <BookingModal event={eventToBook} onClose={() => setEventToBook(null)} onBooked={handleBooked} />
      )}
    </div>
  );
}
