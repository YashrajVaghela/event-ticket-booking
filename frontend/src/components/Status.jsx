import { AlertCircle, CheckCircle2, SearchX } from 'lucide-react';

// Small components for loading, error, success and "nothing found" messages.

export function Loading({ text = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 text-slate-400">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-pink-500 border-t-transparent" />
      {text}
    </div>
  );
}

export function ErrorMessage({ message }) {
  if (!message) {
    return null;
  }
  return (
    <p className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
      <AlertCircle size={18} className="mt-0.5 shrink-0" /> {message}
    </p>
  );
}

export function SuccessMessage({ message }) {
  if (!message) {
    return null;
  }
  return (
    <p className="flex items-start gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
      <CheckCircle2 size={18} className="mt-0.5 shrink-0" /> {message}
    </p>
  );
}

export function EmptyState({ text }) {
  return (
    <div className="flex flex-col items-center rounded-3xl border border-dashed border-white/15 py-16 text-center text-slate-400">
      <SearchX size={40} className="mb-3 text-slate-500" />
      {text}
    </div>
  );
}
