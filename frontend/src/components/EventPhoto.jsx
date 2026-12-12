import { eventPhoto, categoryPhoto } from '../utils/categories';

// The photo of an event. If the admin's image link is broken,
// it switches to the photo for the event's category.
// width: how wide the photo should be loaded, in pixels.
export default function EventPhoto({ event, width, className }) {
  return (
    <img
      src={eventPhoto(event, width)}
      onError={(e) => { e.currentTarget.src = categoryPhoto(event, width); }}
      alt={event.name}
      loading="lazy"
      className={className}
    />
  );
}
