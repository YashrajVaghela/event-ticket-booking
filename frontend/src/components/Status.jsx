// Small components for loading, error and success messages.

export function Loading({ text = 'Loading...' }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-slate-500">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
      {text}
    </div>
  );
}

export function ErrorMessage({ message }) {
  if (!message) {
    return null;
  }
  return (
    <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      {message}
    </p>
  );
}

export function SuccessMessage({ message }) {
  if (!message) {
    return null;
  }
  return (
    <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
      {message}
    </p>
  );
}

export function EmptyState({ text }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white py-12 text-center text-slate-500">
      {text}
    </div>
  );
}
