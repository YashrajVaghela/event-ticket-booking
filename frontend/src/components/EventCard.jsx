import { MapPin, Clock } from 'lucide-react';
import { formatDayAndTime, formatPrice, hasStarted } from '../utils/format';
import { categoryIcon, eventPhoto, categoryPhoto } from '../utils/categories';
import { buttonClass } from './ui';

// One event, shown with a photo, like a poster, and a Book button.
export default function EventCard({ event, onBook }) {
  const soldOut = event.seatsAvailable === 0;
  const started = hasStarted(event);
  const fewLeft = event.seatsAvailable > 0 && event.seatsAvailable <= 10;
  const CategoryIcon = categoryIcon(event.category);
  const date = new Date(event.date);

  // The button text explains why booking is not possible.
  let buttonText = 'Book now';
  if (started) {
    buttonText = 'Started';
  } else if (soldOut) {
    buttonText = 'Sold out';
  }

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] transition duration-300 hover:-translate-y-1 hover:border-pink-500/40 hover:shadow-2xl hover:shadow-pink-500/10">
      {/* The photo, with a dark fade at the bottom so the text stays readable. */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={eventPhoto(event, 600)}
          // If the admin's link is broken, show the category photo instead.
          onError={(e) => { e.currentTarget.src = categoryPhoto(event, 600); }}
          alt={event.name}
          loading="lazy"
          className={'h-full w-full object-cover transition duration-500 group-hover:scale-105 ' + (soldOut ? 'grayscale' : '')}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a12] via-transparent to-transparent" />

        <div className="absolute top-3 left-3 rounded-xl bg-white px-3 py-1.5 text-center shadow-lg">
          <p className="text-lg leading-none font-extrabold text-slate-900">{date.getDate()}</p>
          <p className="text-[11px] font-bold text-pink-600 uppercase">
            {date.toLocaleString('en-IN', { month: 'short' })}
          </p>
        </div>
        <span className="absolute top-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-black/50 px-3 py-1 text-xs font-semibold capitalize backdrop-blur">
          <CategoryIcon size={13} /> {event.category}
        </span>
        {soldOut && (
          <span className="absolute bottom-3 left-3 rounded-md bg-red-500 px-2 py-0.5 text-xs font-bold tracking-wider uppercase">
            Sold out
          </span>
        )}
        {fewLeft && (
          <span className="absolute bottom-3 left-3 rounded-md bg-orange-500 px-2 py-0.5 text-xs font-bold">
            Only {event.seatsAvailable} left
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-lg font-bold">{event.name}</h3>
        <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-400">
          <MapPin size={14} className="shrink-0" /> <span className="line-clamp-1">{event.venue}</span>
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-400">
          <Clock size={14} className="shrink-0" /> {formatDayAndTime(event.date)}
        </p>

        <div className="mt-auto flex items-end justify-between pt-4">
          <div>
            <p className="text-xs text-slate-500">Tickets from</p>
            <p className="text-lg font-extrabold">{formatPrice(event.price)}</p>
          </div>
          <button onClick={() => onBook(event)} disabled={soldOut || started} className={buttonClass}>
            {buttonText}
          </button>
        </div>
      </div>
    </div>
  );
}
