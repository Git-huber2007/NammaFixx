import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';

const SHORTCUTS = [
  { keys: 'Ctrl + K', desc: 'Open Command Palette' },
  { keys: 'D', desc: 'Toggle Dark / Light Mode' },
  { keys: 'L', desc: 'Switch English / ಕನ್ನಡ' },
  { keys: 'T', desc: 'Open Public Ticket Tracker' },
  { keys: '?', desc: 'Show / Hide Keyboard Shortcuts' },
];

function isTypingTarget(target) {
  if (!target) return false;
  const tag = target.tagName;
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target.isContentEditable;
}

/**
 * Global keyboard shortcuts + "?" help modal.
 */
export default function ShortcutHelpModal() {
  const [open, setOpen] = useState(false);
  const { toggleTheme } = useTheme();
  const { toggleLang } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || isTypingTarget(e.target)) return;

      if (e.key === '?') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      } else if (e.key.toLowerCase() === 'd') {
        toggleTheme();
      } else if (e.key.toLowerCase() === 'l') {
        toggleLang();
      } else if (e.key.toLowerCase() === 't') {
        navigate('/track');
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleTheme, toggleLang, navigate]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard shortcuts"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-sm mi-surface border border-[var(--rule-strong)] p-5 space-y-4 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-[var(--rule)]">
          <span className="font-mono-label text-accent-ink">KEYBOARD SHORTCUTS</span>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close shortcuts"
            className="p-1 text-ink-3 hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="space-y-2.5">
          {SHORTCUTS.map((s) => (
            <div key={s.keys} className="flex items-center justify-between text-sm">
              <span className="text-ink-2">{s.desc}</span>
              <kbd className="px-2 py-0.5 border border-[var(--rule)] bg-paper-2 font-mono text-xs text-ink">
                {s.keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
