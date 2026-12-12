// Shared Tailwind classes, so every page looks the same.

// A text box on the dark background.
export const inputClass =
  'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-400 focus:border-pink-400 focus:bg-white/10 focus:ring-4 focus:ring-pink-500/20 focus:outline-none';

// The main button: pink-to-orange gradient.
export const buttonClass =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-pink-500 to-orange-400 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-pink-500/25 transition hover:brightness-110 disabled:cursor-not-allowed disabled:from-slate-600 disabled:to-slate-600 disabled:text-slate-300 disabled:shadow-none';

// A quieter button with a thin border.
export const secondaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10';

// A "glass" box: see-through dark with a thin light border.
export const cardClass = 'rounded-2xl border border-white/10 bg-white/[0.04] backdrop-blur';
