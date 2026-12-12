import { useEffect, useState } from 'react';
import client, { getErrorMessage } from '../api/client';
import EventForm from '../components/EventForm';
import { Loading, ErrorMessage, SuccessMessage, EmptyState } from '../components/Status';
import { formatDate, formatPrice } from '../utils/format';

export default function AdminPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editingEvent, setEditingEvent] = useState(null); // event in the form, or null for "new"
  const [formKey, setFormKey] = useState(0); // changing the key gives a fresh, empty form

  async function loadEvents() {
    try {
      const response = await client.get('/events');
      setEvents(response.data.events);
    } catch (err) {
      setError(getErrorMessage(err));
    }
    setLoading(false);
  }

  useEffect(() => {
    loadEvents();
  }, []);

  // Show a message at the top and scroll up, so the admin sees it.
  function showResult(successText, errorText) {
    setSuccess(successText);
    setError(errorText);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Create a new event, or save changes to the one being edited.
  async function handleSave(details) {
    setSaving(true);
    try {
      if (editingEvent) {
        await client.put('/events/' + editingEvent._id, details);
        showResult('Event "' + details.name + '" was updated.', '');
      } else {
        await client.post('/events', details);
        showResult('Event "' + details.name + '" was created.', '');
      }
      setEditingEvent(null);
      setFormKey(formKey + 1);
      await loadEvents();
    } catch (err) {
      showResult('', getErrorMessage(err));
    }
    setSaving(false);
  }

  function handleEdit(event) {
    setEditingEvent(event);
    setFormKey(formKey + 1);
    showResult('', '');
  }

  function handleStopEditing() {
    setEditingEvent(null);
    setFormKey(formKey + 1);
  }

  async function handleDelete(event) {
    if (!window.confirm('Delete "' + event.name + '"? This cannot be undone.')) {
      return;
    }
    try {
      await client.delete('/events/' + event._id);
      showResult('Event "' + event.name + '" was deleted.', '');
      await loadEvents();
    } catch (err) {
      showResult('', getErrorMessage(err));
    }
  }

  async function handleAddSeats(event) {
    const answer = window.prompt('How many seats to add to "' + event.name + '"?', '10');
    if (answer === null) {
      return; // the admin pressed Cancel
    }
    try {
      await client.post('/events/' + event._id + '/add-seats', { seats: Number(answer) });
      showResult(answer + ' seats added to "' + event.name + '".', '');
      await loadEvents();
    } catch (err) {
      showResult('', getErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900">Admin dashboard</h1>
        <p className="text-sm text-slate-500">Create, change and delete events, and add seats.</p>
      </div>

      <SuccessMessage message={success} />
      <ErrorMessage message={error} />

      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h2 className="mb-4 text-lg font-semibold">
          {editingEvent ? 'Edit "' + editingEvent.name + '"' : 'Add a new event'}
        </h2>
        <EventForm
          key={formKey}
          event={editingEvent}
          onSave={handleSave}
          onCancel={handleStopEditing}
          saving={saving}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold">Upcoming events</h2>
        {loading && <Loading text="Loading events..." />}
        {!loading && events.length === 0 && <EmptyState text="No upcoming events yet. Add one above." />}

        {events.map((event) => (
          <div key={event._id} className="flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-slate-200 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="font-semibold text-slate-900">
                {event.name} <span className="text-xs font-normal text-slate-400">{event.code}</span>
              </p>
              <p className="text-sm text-slate-500">
                <span className="capitalize">{event.category}</span> · {event.venue} · {formatDate(event.date)}
              </p>
              <p className="text-sm text-slate-500">
                {formatPrice(event.price)} · {event.seatsAvailable} seats left
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => handleEdit(event)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100">
                Edit
              </button>
              <button onClick={() => handleAddSeats(event)} className="rounded-lg border border-pink-200 px-3 py-1.5 text-sm font-semibold text-pink-600 hover:bg-pink-50">
                Add seats
              </button>
              <button onClick={() => handleDelete(event)} className="rounded-lg border border-red-300 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50">
                Delete
              </button>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
