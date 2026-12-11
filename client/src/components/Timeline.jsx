import StatusBadge from './StatusBadge';

export default function Timeline({ history = [] }) {
  if (history.length === 0) {
    return <p className="text-sm text-slate-500">No history recorded yet.</p>;
  }

  return (
    <ol className="relative border-l border-slate-200 ml-3 space-y-5">
      {history.map((item, idx) => (
        <li key={idx} className="ml-5">
          <span className="absolute -left-2 flex h-4 w-4 items-center justify-center rounded-full bg-teal-600 ring-4 ring-white" />
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={item.status} />
            <span className="text-xs text-slate-500">
              {new Date(item.at).toLocaleString()}
            </span>
          </div>
          {item.note && <p className="mt-1 text-sm text-slate-700">{item.note}</p>}
          <p className="text-xs text-slate-400 mt-0.5 capitalize">
            By {item.by?.name || 'System'} ({item.role})
          </p>
        </li>
      ))}
    </ol>
  );
}
