import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Ticket, Compass, LayoutDashboard, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

// Tailwind classes for a menu link. The open page is highlighted.
function linkClass({ isActive }) {
  const base = 'inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition';
  if (isActive) {
    return base + ' bg-white/10 text-white';
  }
  return base + ' text-slate-400 hover:text-white';
}

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <header className="sticky top-0 z-20 border-b border-white/5 bg-[#0a0a12]/70 backdrop-blur-xl">
      <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 -rotate-6 items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-orange-400 shadow-lg shadow-pink-500/30">
            <Ticket size={20} className="text-white" />
          </span>
          <span className="text-xl font-extrabold tracking-tight">
            Event<span className="text-pink-400">Book</span>
          </span>
        </Link>

        {user && (
          <div className="flex flex-wrap items-center gap-1">
            <NavLink to="/" end className={linkClass}><Compass size={16} /> Explore</NavLink>
            <NavLink to="/my-bookings" className={linkClass}><Ticket size={16} /> My Tickets</NavLink>
            {isAdmin && <NavLink to="/admin" className={linkClass}><LayoutDashboard size={16} /> Admin</NavLink>}

            {/* The first letter of the user's name in a circle. */}
            <span className="ml-2 hidden h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-orange-400 text-sm font-bold sm:flex" title={user.name}>
              {user.name.charAt(0).toUpperCase()}
            </span>
            <button onClick={handleLogout} title="Log out" className="inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm text-slate-400 hover:text-white">
              <LogOut size={16} /> <span className="sm:hidden">Log out</span>
            </button>
          </div>
        )}
      </nav>
    </header>
  );
}
