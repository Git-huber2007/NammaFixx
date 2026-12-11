import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getRoleHomePath } from '../utils/rolePath';

export default function CommandPalette({ open, onClose }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (open) onClose();
        else window.dispatchEvent(new CustomEvent('nf-open-palette'));
      } else if (e.key === 'Escape' && open) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const baseItems = [
    { label: 'Landing Page', path: '/', tag: 'PUBLIC' },
    { label: 'Public Ward Scorecard (198 Wards)', path: '/scorecard', tag: 'PUBLIC' },
  ];

  const roleItems = !user
    ? [
        { label: 'Sign In', path: '/login', tag: 'AUTH' },
        { label: 'Citizen Registration', path: '/register', tag: 'AUTH' },
      ]
    : [
        { label: 'My Dashboard', path: getRoleHomePath(user.role), tag: user.role.toUpperCase() },
        ...(user.role === 'citizen'
          ? [
              { label: 'Report a Civic Issue', path: '/citizen/new', tag: 'CITIZEN' },
              { label: 'My Complaints', path: '/citizen/complaints', tag: 'CITIZEN' },
            ]
          : []),
        ...(user.role === 'admin'
          ? [
              { label: 'All Complaints & Map View', path: '/admin/complaints', tag: 'ADMIN' },
              { label: 'Escalated Queue (SLA Demo)', path: '/admin/escalated', tag: 'ADMIN' },
              { label: 'Manage Wards', path: '/admin/wards', tag: 'ADMIN' },
              { label: 'Manage Officers', path: '/admin/officers', tag: 'ADMIN' },
            ]
          : []),
      ];

  const allItems = [...baseItems, ...roleItems].filter((item) =>
    `${item.label} ${item.tag}`.toLowerCase().includes(query.toLowerCase())
  );

  const go = (path) => {
    navigate(path);
    setQuery('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-black/45 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg mi-surface shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 px-4 py-3 border-b border-[var(--rule)] bg-paper-2">
          <Search className="w-4 h-4 text-ink-3" />
          <input
            type="text"
            autoFocus
            placeholder="Jump to page or action..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close palette"
            className="text-ink-3 hover:text-ink"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ul className="max-h-72 overflow-y-auto divide-y divide-[var(--rule)]">
          {allItems.length === 0 ? (
            <li className="p-4 text-xs text-ink-3 text-center">No matching routes.</li>
          ) : (
            allItems.map((item) => (
              <li key={item.path}>
                <button
                  type="button"
                  onClick={() => go(item.path)}
                  className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-paper-2 transition-colors"
                >
                  <span className="text-sm font-medium text-ink">{item.label}</span>
                  <span className="font-mono-label text-[10px] text-accent-ink">{item.tag}</span>
                </button>
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  );
}
