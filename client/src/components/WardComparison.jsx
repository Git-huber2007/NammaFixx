import { useMemo, useState } from 'react';

function getWardGrade(ward) {
  if (!ward || ward.total === 0) return '—';
  const score = ward.slaCompliancePct * 0.6 + ward.resolvedPct * 0.4;
  if (score >= 90) return 'A+';
  if (score >= 75) return 'A';
  if (score >= 55) return 'B';
  return 'Needs Action';
}

/**
 * Side-by-side comparison of any two Bengaluru wards on /scorecard.
 */
export default function WardComparison({ scorecard = [] }) {
  const [wardAId, setWardAId] = useState('');
  const [wardBId, setWardBId] = useState('');

  const wardA = useMemo(
    () => scorecard.find((w) => String(w.wardId) === wardAId) || scorecard[0] || null,
    [scorecard, wardAId]
  );
  const wardB = useMemo(
    () => scorecard.find((w) => String(w.wardId) === wardBId) || scorecard[1] || scorecard[0] || null,
    [scorecard, wardBId]
  );

  if (scorecard.length < 2 || !wardA || !wardB) return null;

  const metrics = [
    { label: 'Total Issues', a: wardA.total, b: wardB.total, higherWins: false },
    { label: 'Resolved %', a: `${wardA.resolvedPct}%`, b: `${wardB.resolvedPct}%`, rawA: wardA.resolvedPct, rawB: wardB.resolvedPct, higherWins: true },
    { label: 'SLA Compliance %', a: `${wardA.slaCompliancePct}%`, b: `${wardB.slaCompliancePct}%`, rawA: wardA.slaCompliancePct, rawB: wardB.slaCompliancePct, higherWins: true },
    { label: 'Avg Resolution', a: `${wardA.avgResolutionHours}h`, b: `${wardB.avgResolutionHours}h`, rawA: wardA.avgResolutionHours, rawB: wardB.avgResolutionHours, higherWins: false },
    { label: 'Citizen Rating', a: wardA.avgRating ? `${wardA.avgRating} ★` : '—', b: wardB.avgRating ? `${wardB.avgRating} ★` : '—' },
    { label: 'On-Time Grade', a: getWardGrade(wardA), b: getWardGrade(wardB) },
  ];

  return (
    <div className="mi-surface p-5 space-y-4 print:hidden">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-mono-label text-ink-2">WARD COMPARISON DUEL</h2>
          <p className="text-xs text-ink-3 mt-0.5">
            Compare any two Bengaluru wards head-to-head on SLA compliance and resolution speed.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select first ward"
            value={wardA.wardId}
            onChange={(e) => setWardAId(e.target.value)}
            className="px-3 py-1.5 text-xs mi-input"
          >
            {scorecard.map((w) => (
              <option key={w.wardId} value={w.wardId}>
                #{w.number} {w.name}
              </option>
            ))}
          </select>
          <span className="font-mono-label text-[10px] text-ink-3">VS</span>
          <select
            aria-label="Select second ward"
            value={wardB.wardId}
            onChange={(e) => setWardBId(e.target.value)}
            className="px-3 py-1.5 text-xs mi-input"
          >
            {scorecard.map((w) => (
              <option key={w.wardId} value={w.wardId}>
                #{w.number} {w.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-3 border border-[var(--rule)] divide-x divide-[var(--rule)] text-xs">
        <div className="p-3 bg-paper-2 font-semibold text-ink">
          #{wardA.number} {wardA.name}
        </div>
        <div className="p-3 bg-paper-2 font-mono-label text-ink-3 text-center">METRIC</div>
        <div className="p-3 bg-paper-2 font-semibold text-ink text-right">
          #{wardB.number} {wardB.name}
        </div>
      </div>

      <div className="divide-y divide-[var(--rule)] border-x border-b border-[var(--rule)] text-sm">
        {metrics.map((m) => {
          const aBetter =
            typeof m.rawA === 'number' &&
            typeof m.rawB === 'number' &&
            m.rawA !== m.rawB &&
            (m.higherWins ? m.rawA > m.rawB : m.rawA < m.rawB);
          const bBetter =
            typeof m.rawA === 'number' &&
            typeof m.rawB === 'number' &&
            m.rawA !== m.rawB &&
            (m.higherWins ? m.rawB > m.rawA : m.rawB < m.rawA);

          return (
            <div key={m.label} className="grid grid-cols-3 px-3 py-2.5 items-center">
              <span className={`font-mono ${aBetter ? 'font-bold text-accent-ink' : 'text-ink'}`}>
                {m.a}
              </span>
              <span className="font-mono-label text-[10px] text-ink-3 text-center">
                {m.label}
              </span>
              <span
                className={`font-mono text-right ${bBetter ? 'font-bold text-accent-ink' : 'text-ink'}`}
              >
                {m.b}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
