import { Music, Presentation, Trophy, Drama } from 'lucide-react';

// Make a photo address from Unsplash (free photos). "width" = image width in pixels.
function photo(id, width) {
  return 'https://images.unsplash.com/photo-' + id + '?auto=format&fit=crop&w=' + width + '&q=70';
}

export const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

// How each category looks: an icon and some photos to choose from.
const CATEGORY_INFO = {
  concert: {
    icon: Music,
    photos: ['1501281668745-f7f57925c3b4', '1470229722913-7c0e2dbbafd3', '1459749411175-04bf5292ceea'],
  },
  conference: {
    icon: Presentation,
    photos: ['1540575467063-178a50c2df87', '1505373877841-8d25f7d46678', '1515187029135-18ee286d815b'],
  },
  sports: {
    icon: Trophy,
    photos: ['1540747913346-19e32dc3e97e', '1531415074968-036ba1b575da', '1461896836934-ffe607ba8211'],
  },
  theatre: {
    icon: Drama,
    photos: ['1503095396549-807759245b35', '1507924538820-ede94a04019d'],
  },
};

// The icon component for a category, like <Music />.
export function categoryIcon(category) {
  return CATEGORY_INFO[category].icon;
}

// The photo for an event: the admin's own image link if there is one,
// otherwise a photo for its category.
export function eventPhoto(event, width = 800) {
  return event.imageUrl || categoryPhoto(event, width);
}

// A photo for the event's category. The same event always gets the same photo:
// we add up the letter codes of its event code and pick photo number (sum % count).
export function categoryPhoto(event, width = 800) {
  const photos = CATEGORY_INFO[event.category].photos;
  let sum = 0;
  for (const letter of event.code) {
    sum = sum + letter.charCodeAt(0);
  }
  return photo(photos[sum % photos.length], width);
}

// Every photo of every category, for the mixed background collage.
export function allPhotos(width) {
  const list = [];
  for (const category of CATEGORIES) {
    for (const id of CATEGORY_INFO[category].photos) {
      list.push(photo(id, width));
    }
  }
  return list;
}

// Photo for the banner on the home page.
export const BANNER_PHOTO = photo('1470229722913-7c0e2dbbafd3', 1600);
