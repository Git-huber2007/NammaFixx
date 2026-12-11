import { useEffect, useState } from 'react';
import { Clock, AlertTriangle } from 'lucide-react';

function formatDuration(ms) {
  const totalMinutes = Math.max(1, Math.floor(Math.abs(ms) / 60000));
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${mins}m`;
  return `${mins}m`;
}

export default function SlaTimer({ slaDeadline, status, escalationLevel = 0, isEscalated = false }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);

  if (!slaDeadline || ['RESOLVED', 'CLOSED', 'REJECTED'].includes(status)) {
    return null;
  }

  const diffMs = new Date(slaDeadline).getTime() - now;
  const isOverdue = diffMs < 0;

  return (
    <div className="inline-flex flex-wrap items-center gap-2 font-mono-label">
      <span
        className={`inline-flex items-center gap-1.5 px-2 py-0.5 border ${
          isOverdue
            ? 'border-red-600/40 bg-red-600/10 text-red-700 dark:text-red-400'
            : 'border-[var(--rule)] bg-paper-2 text-ink-2'
        }`}
      >
        {isOverdue ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
        {isOverdue ? `Overdue ${formatDuration(diffMs)}` : `Due in ${formatDuration(diffMs)}`}
      </span>
      {isEscalated && (
        <span className="px-2 py-0.5 bg-accent text-white font-semibold">
          ESC L{escalationLevel}
        </span>
      )}
    </div>
  );
}
