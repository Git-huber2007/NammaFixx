import { useState } from 'react';
import { ChevronDown, ChevronUp, ShieldAlert } from 'lucide-react';

const SLA_ROWS = [
  { category: 'Garbage / Waste', hours: '24h' },
  { category: 'Streetlight', hours: '48h' },
  { category: 'Water Leakage', hours: '48h' },
  { category: 'Pothole / Road Damage', hours: '72h' },
  { category: 'Drainage / Sewage', hours: '72h' },
  { category: 'Other Civic Issues', hours: '96h' },
];

/**
 * Transparent SLA & 15-minute auto-escalation explainer drawer.
 */
export default function SlaRulesPanel() {
  const [open, setOpen] = useState(false);

  return (
    <div className="mi-surface p-4 sm:p-5 print:hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 text-left"
      >
        <div className="flex items-center gap-2.5">
          <ShieldAlert className="w-4 h-4 text-accent-ink shrink-0" />
          <div>
            <span className="font-mono-label text-ink block">
              HOW SLA &amp; AUTO-ESCALATION WORK
            </span>
            <span className="text-xs text-ink-3">
              Category deadlines (24h–96h) + 15-minute escalation watchdog (L0 → L1 → L2)
            </span>
          </div>
        </div>
        {open ? <ChevronUp className="w-4 h-4 text-ink-3" /> : <ChevronDown className="w-4 h-4 text-ink-3" />}
      </button>

      {open && (
        <div className="mt-4 pt-4 border-t border-[var(--rule)] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="space-y-2">
            <span className="font-mono-label text-[10px] text-ink-3 block">
              GUARANTEED CATEGORY DEADLINES
            </span>
            <div className="divide-y divide-[var(--rule)] border border-[var(--rule)]">
              {SLA_ROWS.map((r) => (
                <div key={r.category} className="flex items-center justify-between px-3 py-1.5">
                  <span className="text-ink-2">{r.category}</span>
                  <span className="font-mono font-semibold text-ink">{r.hours}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <span className="font-mono-label text-[10px] text-ink-3 block">
              15-MINUTE ESCALATION PIPELINE
            </span>
            <ol className="space-y-2 text-ink-2 list-decimal list-inside">
              <li>Every 15 minutes, a server cron job checks all open tickets past their SLA deadline.</li>
              <li>Overdue tickets escalate <strong className="text-ink">L0 → L1 → L2</strong> and notify the BBMP Admin.</li>
              <li>Priority score increases automatically so overdue issues jump to the top of the officer queue.</li>
              <li>Officers cannot mark <strong className="text-ink">RESOLVED</strong> without uploading an after-photo.</li>
            </ol>
          </div>
        </div>
      )}
    </div>
  );
}
