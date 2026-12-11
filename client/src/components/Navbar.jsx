import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Moon, Sun, LogOut, Plus, Search, KeyRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import { getRoleHomePath } from '../utils/rolePath';
import NotificationBell from './NotificationBell';
import CommandPalette from './CommandPalette';
import ChangePasswordModal from './ChangePasswordModal';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { lang, toggleLang, t } = useLanguage();
  const navigate = useNavigate();
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [pwdOpen, setPwdOpen] = useState(false);

  useEffect(() => {
    const handler = () => setPaletteOpen(true);
    window.addEventListener('nf-open-palette', handler);
    return () => window.removeEventListener('nf-open-palette', handler);
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/login');
  };

  return (
    <header
      className="sticky top-0 z-40 h-14 border-b border-[var(--rule)] backdrop-blur-md"
      style={{ backgroundColor: 'color-mix(in srgb, var(--paper) 92%, transparent)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-4">
        <Link to="/" className="group flex items-center gap-2.5">
          {/* Motion Index inspired 3-circle kinetic mark */}
          <svg className="w-7 h-7 overflow-visible" viewBox="0 0 28 28" aria-hidden="true">
            <circle
              cx="6"
              cy="14"
              r="3.2"
              fill="var(--ink)"
              className="transition-transform duration-300 ease-out group-hover:-translate-x-1"
            />
            <circle cx="14" cy="14" r="3.8" fill="var(--accent)" />
            <circle
              cx="22"
              cy="14"
              r="3.2"
              fill="var(--ink)"
              className="transition-transform duration-300 ease-out group-hover:translate-x-1"
            />
          </svg>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-xl font-semibold tracking-tight text-ink transition-all duration-300 group-hover:font-extrabold">
              NammaFix
            </span>
            <span className="hidden sm:inline font-mono-label text-ink-3">080 · BLR</span>
          </div>
        </Link>

        <nav className="flex items-center gap-2 sm:gap-3 text-sm">
          <Link
            to="/scorecard"
            className="px-2.5 py-1.5 font-mono-label text-ink-2 hover:text-ink transition-colors"
          >
            {t('nav_scorecard')}
          </Link>
          <Link
            to="/track"
            className="px-2.5 py-1.5 font-mono-label text-ink-2 hover:text-ink transition-colors"
          >
            {t('nav_track')}
          </Link>

          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Open command palette"
            className="hidden sm:inline-flex items-center gap-2 h-8 px-2.5 border border-[var(--rule)] text-ink-2 hover:text-ink hover:bg-paper-2 transition font-mono-label"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Jump</span>
            <kbd className="px-1 border border-[var(--rule)] text-[10px]">Ctrl K</kbd>
          </button>

          <button
            type="button"
            onClick={toggleLang}
            aria-label="Switch language"
            className="h-8 px-2 inline-flex items-center justify-center border border-[var(--rule)] text-ink-2 hover:text-ink hover:bg-paper-2 transition font-mono-label text-[11px]"
          >
            {lang === 'en' ? 'ಕನ್ನಡ' : 'EN'}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label="Toggle theme"
            className="h-8 w-8 inline-flex items-center justify-center border border-[var(--rule)] text-ink-2 hover:text-ink hover:bg-paper-2 transition"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {!user ? (
            <>
              <Link
                to="/login"
                className="px-3 py-1.5 text-xs font-medium mi-btn-secondary"
              >
                {t('nav_signin')}
              </Link>
              <Link
                to="/register"
                className="px-3.5 py-1.5 text-xs font-medium mi-btn-primary"
              >
                {t('nav_report')}
              </Link>
            </>
          ) : (
            <>
              <Link
                to={getRoleHomePath(user.role)}
                className="px-2.5 py-1.5 font-mono-label text-ink hover:text-accent-ink transition-colors"
              >
                {t('nav_dashboard')}
              </Link>
              {user.role === 'citizen' && (
                <Link
                  to="/citizen/new"
                  className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium mi-btn-primary"
                >
                  <Plus className="w-3.5 h-3.5" /> Report
                </Link>
              )}
              <NotificationBell />
              <button
                type="button"
                onClick={() => setPwdOpen(true)}
                title="Change password"
                className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--rule)] bg-paper-2 font-mono-label text-ink-2 hover:text-ink hover:border-[var(--ink)] transition"
              >
                <KeyRound className="w-3 h-3" />
                {user.name} · {user.role}
              </button>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Logout"
                className="h-8 px-2.5 inline-flex items-center gap-1.5 text-xs font-medium mi-btn-secondary"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          )}
        </nav>
      </div>
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
      <ChangePasswordModal open={pwdOpen} onClose={() => setPwdOpen(false)} />
    </header>
  );
}
