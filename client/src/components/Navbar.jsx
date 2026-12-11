import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../utils/rolePath';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <header className="bg-white/90 backdrop-blur-md border-b border-stone-200/80 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-teal-700 text-white font-bold text-sm">
            NF
          </span>
          <div className="leading-tight">
            <span className="font-bold text-lg text-stone-900 block">NammaFix</span>
            <span className="text-[10px] font-medium text-teal-700 tracking-wide block">
              Bengaluru Civic Tracker
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link to="/scorecard" className="text-slate-600 hover:text-teal-700">
            Scorecard
          </Link>
          {!user ? (
            <>
              <Link to="/login" className="text-slate-600 hover:text-teal-700">
                Login
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition"
              >
                Register
              </Link>
            </>
          ) : (
            <>
              <Link
                to={getRoleHomePath(user.role)}
                className="text-slate-700 hover:text-teal-700"
              >
                Dashboard
              </Link>
              {user.role === 'citizen' && (
                <Link
                  to="/citizen/new"
                  className="hidden sm:inline-block text-teal-700 hover:text-teal-800"
                >
                  + Report
                </Link>
              )}
              <NotificationBell />
              <span className="hidden sm:inline-block px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-xs capitalize">
                {user.name} ({user.role})
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
              >
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
