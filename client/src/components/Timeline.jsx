import StatusBadge from './StatusBadge';

export default function Timeline({ history = [] }) {
  if (history.length === 0) {
    return <p className="text-sm text-ink-3">No history recorded yet.</p>;
  }

  return (
    <ol className="relative border-l border-[var(--rule-strong)] ml-2.5 space-y-6">
      {history.map((item, idx) => (
        <li key={idx} className="ml-5">
          <span className="absolute -left-[5px] mt-1.5 h-2.5 w-2.5 rounded-full bg-accent ring-4 ring-[var(--paper)]" />
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge status={item.status} />
            <span className="font-mono-label text-ink-3">
              {new Date(item.at).toLocaleString()}
            </span>
          </div>
          {item.note && <p className="mt-1.5 text-sm text-ink">{item.note}</p>}
          <p className="font-mono-label text-ink-3 mt-1">
            {item.by?.name || 'System'} · {item.role}
          </p>
        </li>
      ))}
    </ol>
  );
}
