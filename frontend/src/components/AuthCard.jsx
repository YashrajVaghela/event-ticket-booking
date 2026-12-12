// The layout for the login and register pages:
// a colourful welcome panel on the left and the form on the right.
export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="mx-auto mt-6 grid max-w-4xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-fuchsia-600 via-pink-500 to-orange-400 p-10 text-white md:flex">
        <p className="text-5xl">🎉</p>
        <div>
          <h2 className="text-3xl font-extrabold leading-tight">Live events, one tap away.</h2>
          <p className="mt-3 text-white/85">Concerts, sports, theatre and conferences. Book your seats in seconds.</p>
        </div>
        <p className="text-3xl tracking-widest">🎸 🏏 🎭 🎤</p>
      </div>

      <div className="p-8 sm:p-10">
        <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
        <p className="mt-1 mb-6 text-sm text-slate-500">{subtitle}</p>
        {children}
      </div>
    </div>
  );
}

// Shared Tailwind classes, so all form fields and main buttons look the same.
export const inputClass =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm focus:border-pink-400 focus:bg-white focus:ring-4 focus:ring-pink-100 focus:outline-none';

export const buttonClass =
  'w-full rounded-xl bg-gradient-to-r from-pink-500 to-orange-400 px-4 py-3 text-sm font-semibold text-white shadow-md shadow-pink-200 hover:brightness-105 disabled:cursor-not-allowed disabled:from-slate-300 disabled:to-slate-300 disabled:shadow-none';
