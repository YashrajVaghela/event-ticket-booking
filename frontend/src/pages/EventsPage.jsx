import { useEffect, useState } from 'react';
import client, { getErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import EventCard from '../components/EventCard';
import BookingModal from '../components/BookingModal';
import { Loading, ErrorMessage, SuccessMessage, EmptyState } from '../components/Status';
import { inputClass } from '../components/AuthCard';
import { CATEGORIES, CATEGORY_STYLES } from '../utils/format';

const EMPTY_FILTERS = {
  name: '', venue: '', category: '', from: '', to: '', minPrice: '', maxPrice: '',
};

// Turn the filters into search parameters. Empty boxes are left out.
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
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [showMoreFilters, setShowMoreFilters] = useState(false);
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

  // A category chip searches straight away.
  function handleCategoryClick(category) {
    const newFilters = { ...filters, category: category };
    setFilters(newFilters);
    loadEvents(newFilters);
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

  // Classes for a category chip. The chosen one is dark.
  function chipClass(isChosen) {
    const base = 'flex items-center gap-2 whitespace-nowrap rounded-full px-4 py-2 text-sm font-semibold capitalize transition';
    if (isChosen) {
      return base + ' bg-slate-900 text-white shadow';
    }
    return base + ' bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-pink-300';
  }

  return (
    <div className="space-y-8">
      {/* Hero banner with the main search box */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-10 text-white sm:px-10 sm:py-14">
        <div className="absolute -top-24 -right-20 h-72 w-72 rounded-full bg-pink-500/40 blur-3xl" />
        <div className="absolute -bottom-24 left-10 h-72 w-72 rounded-full bg-orange-400/30 blur-3xl" />
        <div className="relative max-w-2xl">
          <p className="text-sm font-semibold text-pink-300">Hey {user.name} 👋</p>
          <h1 className="mt-2 text-3xl leading-tight font-extrabold sm:text-5xl">
            What&apos;s your plan <span className="bg-gradient-to-r from-pink-400 to-orange-300 bg-clip-text text-transparent">this weekend?</span>
          </h1>
          <p className="mt-3 text-slate-300">Concerts, matches, plays and meetups. Find it, book it, enjoy it.</p>

          <form onSubmit={handleSearch} className="mt-6 flex gap-2 rounded-2xl bg-white p-2 shadow-xl">
            <input
              name="name"
              placeholder="Search for events..."
              value={filters.name}
              onChange={handleFilterChange}
              className="w-full rounded-xl px-3 text-sm text-slate-800 focus:outline-none"
            />
            <button type="submit" className="rounded-xl bg-gradient-to-r from-pink-500 to-orange-400 px-6 py-3 text-sm font-semibold text-white hover:brightness-105">
              Search
            </button>
          </form>
        </div>
      </section>

      {/* Category chips */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button onClick={() => handleCategoryClick('')} className={chipClass(filters.category === '')}>
          ✨ All
        </button>
        {CATEGORIES.map((category) => (
          <button key={category} onClick={() => handleCategoryClick(category)} className={chipClass(filters.category === category)}>
            {CATEGORY_STYLES[category].emoji} {category}
          </button>
        ))}
        <button
          onClick={() => setShowMoreFilters(!showMoreFilters)}
          className="ml-auto rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap text-pink-600 hover:bg-pink-50"
        >
          {showMoreFilters ? 'Hide filters ▲' : 'More filters ▼'}
        </button>
      </div>

      {/* Extra filters: venue, dates and price */}
      {showMoreFilters && (
        <form onSubmit={handleSearch} className="grid grid-cols-1 gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 sm:grid-cols-2 lg:grid-cols-4">
          <input name="venue" placeholder="Venue or city" value={filters.venue} onChange={handleFilterChange} className={inputClass} />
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
          <div className="flex gap-2 sm:col-span-2 lg:col-span-4 lg:justify-end">
            <button type="button" onClick={handleClear} className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50">
              Clear all
            </button>
            <button type="submit" className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800">
              Apply filters
            </button>
          </div>
        </form>
      )}

      <SuccessMessage message={success} />
      <ErrorMessage message={error} />

      <div className="flex items-baseline justify-between">
        <h2 className="text-xl font-bold text-slate-900">Upcoming events</h2>
        {!loading && <p className="text-sm text-slate-400">{events.length} found</p>}
      </div>

      {loading && <Loading text="Finding events for you..." />}

      {!loading && !error && events.length === 0 && (
        <EmptyState text="No events match your search. Try other filters." />
      )}

      {!loading && events.length > 0 && (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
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
