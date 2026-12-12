import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Ticket, Compass, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Tailwind classes for a menu link. The open page is highlighted.
function linkClass({ isActive }) {
  const base = 'inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition sm:px-4';
  if (isActive) {
    return base + ' bg-white/10 text-white';
  }
  return base + ' text-slate-400 hover:text-white';
}

// The top bar. It is always one row, 64px high, at the top of every page:
// logo on the left, menu in the middle, user and log out on the right.
export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-[#0a0a12]/80 backdrop-blur-xl">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="flex h-9 w-9 -rotate-6 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-orange-400 shadow-lg shadow-pink-500/30">
            <Ticket size={20} className="text-white" />
          </span>
          {/* On small phones only the logo icon shows, to keep one row. */}
          <span className="hidden text-xl font-extrabold tracking-tight min-[420px]:inline">
            Event<span className="text-pink-400">Book</span>
          </span>
        </Link>

        {user && (
          <>
            {/* Menu: icons only on phones, icons and words on bigger screens. */}
            <div className="flex items-center gap-1">
              <NavLink to="/" end className={linkClass} title="Explore">
                <Compass size={18} /> <span className="hidden sm:inline">Explore</span>
              </NavLink>
              <NavLink to="/my-bookings" className={linkClass} title="My Tickets">
                <Ticket size={18} /> <span className="hidden sm:inline">My Tickets</span>
              </NavLink>
              {isAdmin && (
                <NavLink to="/admin" className={linkClass} title="Admin">
                  <LayoutDashboard size={18} /> <span className="hidden sm:inline">Admin</span>
                </NavLink>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {/* The first letter of the user's name in a circle. */}
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-orange-400 text-sm font-bold" title={user.name}>
                {user.name.charAt(0).toUpperCase()}
              </span>
              <button onClick={handleLogout} title="Log out" className="rounded-full p-2 text-slate-400 hover:bg-white/10 hover:text-white">
                <LogOut size={18} />
              </button>
            </div>
          </>
        )}
      </nav>
    </header>
  );
}
