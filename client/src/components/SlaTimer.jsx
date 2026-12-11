import { useEffect, useState } from 'react';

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
    <div className="inline-flex items-center gap-2 text-xs font-medium">
      <span
        className={`px-2 py-0.5 rounded-md ${
          isOverdue
            ? 'bg-red-50 text-red-700 border border-red-200'
            : 'bg-teal-50 text-teal-700 border border-teal-200'
        }`}
      >
        {isOverdue ? `Overdue by ${formatDuration(diffMs)}` : `Due in ${formatDuration(diffMs)}`}
      </span>
      {isEscalated && (
        <span className="px-2 py-0.5 rounded-md bg-red-600 text-white">
          Escalated L{escalationLevel}
        </span>
      )}
    </div>
  );
}
