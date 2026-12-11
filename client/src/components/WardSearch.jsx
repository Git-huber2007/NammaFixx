import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getPublicScorecardApi } from '../api/public.api';

/**
 * Glassmorphic ward lookup for the hero. Leads with location, the way civic
 * trackers do, and runs off the public scorecard so it needs no login.
 */
// Popular locality names that are not official BBMP ward names. Each maps to the
// ward whose polygon centroid it sits nearest, by a clear margin over the runner-up:
//   Indiranagar -> #80 Hoysalanagar (0.22 km; next 1.03 km)
//   Whitefield  -> #84 Hagadooru    (0.45 km; next 2.48 km)
// Electronic City is deliberately absent: its nearest ward is 5.0 km away, which is
// not close enough to claim, so it stays unmatched rather than routed to a guess.
const LOCALITY_ALIASES = { indiranagar: 80, whitefield: 84 };

export default function WardSearch() {
  const [wards, setWards] = useState([]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const boxRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Failure is silent: the hero must still render without the scorecard.
    getPublicScorecardApi()
      .then((res) => setWards(res.data?.data?.scorecard || []))
      .catch(() => setWards([]));
  }, []);

  useEffect(() => {
    const onDocClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const aliasNo = Object.entries(LOCALITY_ALIASES).find(([k]) => k.startsWith(q))?.[1];
    return wards
      .filter(
        (w) =>
          w.name?.toLowerCase().includes(q) ||
          w.zone?.toLowerCase().includes(q) ||
          String(w.number) === q ||
          w.number === aliasNo
      )
      .slice(0, 6);
  }, [wards, query]);

  const go = (ward) => {
    if (!ward) return;
    setOpen(false);
    navigate(`/scorecard?ward=${encodeURIComponent(ward.wardId)}`);
  };

  const onKeyDown = (e) => {
    if (e.key === 'Escape') return setOpen(false);
    if (!matches.length) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % matches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i - 1 + matches.length) % matches.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(matches[active]);
    }
  };

  return (
    <div ref={boxRef} className="relative max-w-md">
      <div className="flex items-center gap-3 rounded-xl bg-white/10 backdrop-blur-md border border-white/30 px-4 py-3 shadow-lg focus-within:bg-white/15 focus-within:border-white/50 transition">
        <svg
          className="w-5 h-5 shrink-0 text-white/70"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 21l-4.35-4.35M17 10.5a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z"
          />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Find your ward — Jayanagar, Indiranagar…"
          aria-label="Search for your ward"
          role="combobox"
          aria-expanded={open && matches.length > 0}
          aria-controls="nf-ward-options"
          aria-autocomplete="list"
          aria-activedescendant={open && matches.length ? `nf-ward-opt-${active}` : undefined}
          className="w-full bg-transparent text-white placeholder:text-white/60 text-sm sm:text-base focus:outline-none [&::-webkit-search-cancel-button]:hidden"
        />
      </div>

      {open && matches.length > 0 && (
        <ul
          id="nf-ward-options"
          role="listbox"
          className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-white/20 bg-slate-900/70 backdrop-blur-xl shadow-2xl"
        >
          {matches.map((w, i) => (
            <li
              key={w.wardId}
              id={`nf-ward-opt-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => go(w)}
              className={`cursor-pointer px-4 py-2.5 flex items-baseline justify-between gap-3 ${
                i === active ? 'bg-white/15' : ''
              }`}
            >
              <span className="text-sm text-white">
                <span className="text-white/50">#{w.number}</span> {w.name}
                <span className="block text-xs text-white/50">{w.zone}</span>
              </span>
              <span className="text-xs font-medium text-amber-300 shrink-0">
                {w.resolvedPct}% resolved
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
