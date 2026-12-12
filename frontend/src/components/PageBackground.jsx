import { allPhotos } from '../utils/categories';

// The same background on every page: a tilted collage of event photos
// (concerts, sports, theatre, conferences), with a dark layer on top.
// light = true shows the photos a bit more (used on login and sign-up).
export default function PageBackground({ light = false }) {
  const photos = allPhotos(400);

  // Repeat the photos 4 times, so the collage fills the whole screen.
  const tiles = [...photos, ...photos, ...photos, ...photos];

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#0a0a12]">
      {/* The collage: a grid of photos, turned a little and made bigger than the screen. */}
      <div className="absolute -inset-1/4 grid -rotate-6 grid-cols-4 gap-3 sm:grid-cols-6">
        {tiles.map((src, index) => (
          <img key={index} src={src} alt="" loading="lazy" className="h-44 w-full rounded-xl object-cover" />
        ))}
      </div>

      {/* Dark layer, so text on top is easy to read. */}
      <div className={'absolute inset-0 ' + (light ? 'bg-[#0a0a12]/75' : 'bg-[#0a0a12]/90')} />

      {/* Soft pink and orange glows. */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(236,72,153,0.2),transparent_40%),radial-gradient(circle_at_90%_40%,rgba(251,146,60,0.12),transparent_35%)]" />
    </div>
  );
}
