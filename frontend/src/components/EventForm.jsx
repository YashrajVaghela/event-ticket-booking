import { useState } from 'react';
import { inputClass, buttonClass, secondaryButtonClass } from './ui';
import { toDateTimeInput } from '../utils/format';
import { CATEGORIES } from '../utils/categories';

const EMPTY_FORM = {
  code: '', name: '', venue: '', category: 'concert', date: '', price: '', seatsAvailable: '',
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
  };
}

// The form to create a new event or edit one.
// event: the event to edit, or null to create a new one.
export default function EventForm({ event, onSave, onCancel, saving }) {
  const [form, setForm] = useState(event ? toFormValues(event) : EMPTY_FORM);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    // Send numbers as numbers and the date as a full date-time.
    onSave({
      ...form,
      date: new Date(form.date).toISOString(),
      price: Number(form.price),
      seatsAvailable: Number(form.seatsAvailable),
    });
  }

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Event code</span>
        <input name="code" required placeholder="ROCK-2026" value={form.code} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Name</span>
        <input name="name" required value={form.name} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Venue</span>
        <input name="venue" required value={form.venue} onChange={handleChange} className={inputClass} />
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
        <input name="date" type="datetime-local" required value={form.date} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Ticket price (₹)</span>
        <input name="price" type="number" min="0" required value={form.price} onChange={handleChange} className={inputClass} />
      </label>
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-slate-300">Seats available</span>
        <input name="seatsAvailable" type="number" min="0" step="1" required value={form.seatsAvailable} onChange={handleChange} className={inputClass} />
      </label>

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
