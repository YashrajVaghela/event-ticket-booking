import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Ticket, Compass, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Tailwind classes for a menu link. The open page is highlighted.
function linkClass({ isActive }) {
  const base = 'inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition';
  if (isActive) {
    return base + ' bg-pink-50 text-pink-600';
  }
  return base + ' text-slate-600 hover:bg-slate-100 hover:text-slate-900';
}

// The top bar, the same on every page. It uses the full screen width:
// logo at the left edge, menu in the centre, user and log out at the right edge.
export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/95 shadow-sm backdrop-blur-xl">
      <nav className="flex h-16 w-full items-center px-4 sm:px-8 lg:px-12">
        {/* Left part. "flex-1" makes the left and right parts the same width, so the menu sits exactly in the centre. */}
        <div className="flex flex-1">
          <Link to="/" className="flex shrink-0 items-center gap-2">
            <span className="flex h-9 w-9 -rotate-6 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-orange-400 shadow-md shadow-pink-500/30">
              <Ticket size={20} className="text-white" />
            </span>
            <span className="hidden text-xl font-extrabold tracking-tight text-slate-900 min-[420px]:inline">
              Event<span className="text-pink-500">Book</span>
            </span>
          </Link>
        </div>

        {user && (
          <>
            {/* Menu in the centre: icons only on phones, icons and words on bigger screens. */}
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

            {/* Right part, pushed to the right edge. */}
            <div className="flex flex-1 items-center justify-end gap-3">
              <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-white py-1 pr-3 pl-1">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-orange-400 text-xs font-bold text-white">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-32 truncate text-sm font-medium text-slate-700 md:inline">{user.name}</span>
              </div>
              <button onClick={handleLogout} title="Log out" className="inline-flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900">
                <LogOut size={18} /> <span className="hidden md:inline">Log out</span>
              </button>
            </div>
          </>
        )}
      </nav>
    </header>
  );
}
