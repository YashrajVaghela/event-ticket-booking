import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

// Tailwind classes for a menu link. The open page is highlighted.
function linkClass({ isActive }) {
  const base = 'rounded-full px-4 py-2 text-sm font-medium transition';
  if (isActive) {
    return base + ' bg-white/15 text-white';
  }
  return base + ' text-slate-300 hover:text-white';
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-20 bg-slate-950/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-orange-400 text-lg">
            🎟️
          </span>
          <span className="text-xl font-extrabold tracking-tight text-white">
            Event<span className="text-pink-400">Book</span>
          </span>
        </Link>

        {user && (
          <div className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={linkClass}>Explore</NavLink>
            <NavLink to="/my-bookings" className={linkClass}>My Tickets</NavLink>
            {isAdmin && <NavLink to="/admin" className={linkClass}>Admin</NavLink>}

            {/* The first letter of the user's name in a circle. */}
            <span className="ml-2 hidden h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-orange-400 text-sm font-bold text-white sm:flex" title={user.name}>
              {user.name.charAt(0).toUpperCase()}
            </span>
            <button onClick={handleLogout} className="rounded-full px-4 py-2 text-sm font-medium text-slate-300 hover:text-white">
              Log out
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
