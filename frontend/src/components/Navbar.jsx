import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Tailwind classes for a menu link. The open page gets a darker colour.
function linkClass({ isActive }) {
  const base = 'rounded-lg px-3 py-2 text-sm font-medium';
  if (isActive) {
    return base + ' bg-indigo-50 text-indigo-700';
  }
  return base + ' text-slate-600 hover:bg-slate-100';
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-xl font-bold text-indigo-600">
          🎟️ EventBook
        </Link>

        {user && (
          <div className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={linkClass}>Events</NavLink>
            <NavLink to="/my-bookings" className={linkClass}>My Bookings</NavLink>
            {isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}
            <span className="hidden px-3 text-sm text-slate-500 sm:inline">Hi, {user.name}</span>
            <button
              onClick={handleLogout}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Log out
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
