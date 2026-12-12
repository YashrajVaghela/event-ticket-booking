import { useState } from 'react';
import { inputClass, buttonClass, secondaryButtonClass } from './ui';
import { toDateTimeInput } from '../utils/format';
import { CATEGORIES } from '../utils/categories';

const EMPTY_FORM = {
  code: '', name: '', venue: '', category: 'concert', date: '', price: '', seatsAvailable: '', imageUrl: '',
};

// Turn a saved event into form values (all strings, as the inputs need).
function toFormValues(event) {
  return {
    code: event.code,
    name: event.name,
    venue: event.venue,
    category: event.category,
    date: toDateTimeInput(event.date),
    price: String(event.price),
    seatsAvailable: String(event.seatsAvailable),
    imageUrl: event.imageUrl || '',
  };
}

// The form to create a new event or edit one.
// event: the event to edit, or null to create a new one.
export default function EventForm({ event, onSave, onCancel, saving }) {
  const [form, setForm] = useState(event ? toFormValues(event) : EMPTY_FORM);
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    // The same rule as the backend: an event must be in the future.
    if (new Date(form.date) <= new Date()) {
      setError('Event date must be in the future');
      return;
    }
    setError('');
    // Send numbers as numbers and the date as a full date-time.
    onSave({
      ...form,
      code: form.code.trim().toUpperCase(),
      imageUrl: form.imageUrl.trim(), // empty means: use the category photo
      date: new Date(form.date).toISOString(),
      price: Number(form.price),
      seatsAvailable: Number(form.seatsAvailable),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Event code</span>
        <input name="code" required placeholder="ROCK-2026" pattern="[A-Za-z0-9\-]{3,20}" title="3 to 20 letters, numbers or dashes" value={form.code} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Name</span>
        <input name="name" required minLength="3" maxLength="100" value={form.name} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Venue</span>
        <input name="venue" required minLength="3" maxLength="100" value={form.venue} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Category</span>
        <select name="category" value={form.category} onChange={handleChange} className={inputClass + ' capitalize'}>
          {CATEGORIES.map((category) => (
            <option key={category} value={category} className="bg-[#12121d]">{category}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Date and time</span>
        <input name="date" type="datetime-local" required min={toDateTimeInput(new Date())} value={form.date} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Ticket price (₹)</span>
        <input name="price" type="number" min="0" max="1000000" required value={form.price} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Seats available</span>
        <input name="seatsAvailable" type="number" min="0" max="100000" step="1" required value={form.seatsAvailable} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block sm:col-span-2">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Image URL (optional)</span>
        <input name="imageUrl" type="url" pattern="https?://.+" maxLength="500" title="A link that starts with http:// or https://" placeholder="https://... (leave empty to use a photo for the category)" value={form.imageUrl} onChange={handleChange} className={inputClass} />
      </label>

      {error && <p className="text-sm text-red-400 sm:col-span-2">{error}</p>}
      <div className="flex items-end gap-2">
        <button type="submit" disabled={saving} className={buttonClass + " flex-1"}>
          {saving ? 'Saving...' : event ? 'Save changes' : 'Create event'}
        </button>
        {event && (
          <button type="button" onClick={onCancel} className={secondaryButtonClass + ' flex-1'}>
            Stop editing
          </button>
        )}
      </div>
    </form>
  );
}
