import { Ticket, Zap, ShieldCheck } from 'lucide-react';
import { LOGIN_PHOTO } from '../utils/categories';

// The layout for the login and sign-up pages:
// a full-screen concert photo, a welcome text, and the form in a glass box.
export default function AuthCard({ title, subtitle, children }) {
  return (
    <div className="relative">
      {/* Background photo with a dark overlay, behind everything. */}
      <div className="fixed inset-0 -z-10">
        <img src={LOGIN_PHOTO} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0a12] via-[#0a0a12]/85 to-[#0a0a12]/40" />
      </div>

      <div className="grid items-center gap-10 py-6 md:min-h-[75vh] md:grid-cols-2">
        <div className="hidden md:block">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-pink-300">
            <Zap size={14} /> Live events near you
          </p>
          <h2 className="mt-5 text-5xl leading-tight font-extrabold">
            Your next great night out <span className="bg-gradient-to-r from-pink-400 to-orange-300 bg-clip-text text-transparent">starts here.</span>
          </h2>
          <ul className="mt-8 space-y-3 text-slate-300">
            <li className="flex items-center gap-3"><Ticket size={18} className="text-pink-400" /> Concerts, sports, theatre and conferences</li>
            <li className="flex items-center gap-3"><Zap size={18} className="text-pink-400" /> Book your seats in a few seconds</li>
            <li className="flex items-center gap-3"><ShieldCheck size={18} className="text-pink-400" /> Cancel any time before the event starts</li>
          </ul>
        </div>

        <div className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-[#11111c]/80 p-8 shadow-2xl backdrop-blur-xl sm:p-10">
          <h1 className="text-2xl font-bold text-white">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-slate-400">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}
