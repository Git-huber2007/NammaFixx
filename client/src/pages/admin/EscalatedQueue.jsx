import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getComplaintsApi } from '../../api/complaints.api';
import { runEscalationCheckApi } from '../../api/admin.api';
import DashboardShell from '../../components/DashboardShell';
import Loader from '../../components/Loader';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import SlaTimer from '../../components/SlaTimer';

export default function EscalatedQueue() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);

  const loadEscalated = () => {
    setLoading(true);
    getComplaintsApi({ isEscalated: true, sort: 'escalated', limit: 30 })
      .then((res) => setItems(res.data?.data?.items || []))
      .catch(() => toast.error('Failed to load escalated queue.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadEscalated();
  }, []);

  const handleRunEscalation = async () => {
    setRunning(true);
    try {
      const res = await runEscalationCheckApi();
      toast.success(res.data?.message || 'Escalation check finished.');
      loadEscalated();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to run escalation check.');
    } finally {
      setRunning(false);
    }
  };

  return (
    <DashboardShell
      tag="SLA BREACH QUEUE"
      title="Escalated Complaints Queue"
      subtitle="Sorted by escalation level, then oldest first."
      actions={
        <button
          type="button"
          disabled={running}
          onClick={handleRunEscalation}
          className="px-4 py-2 text-xs font-medium bg-accent text-white hover:opacity-90 disabled:opacity-50"
        >
          {running ? 'Running Check...' : 'Run Escalation Check (Demo)'}
        </button>
      }
    >
      {loading ? (
        <Loader label="Loading escalated complaints..." />
      ) : items.length === 0 ? (
        <EmptyState
          title="No escalated complaints"
          description="Click 'Run Escalation Check (Demo)' to scan for overdue complaints."
        />
      ) : (
        <div className="space-y-3">
          {items.map((c) => (
            <div
              key={c._id}
              className="mi-surface border-l-4 border-l-accent p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono-label text-accent-ink">{c.ticketId}</span>
                  <StatusBadge status={c.status} />
                  <SlaTimer
                    slaDeadline={c.slaDeadline}
                    status={c.status}
                    escalationLevel={c.escalationLevel}
                    isEscalated={c.isEscalated}
                  />
                </div>
                <h3 className="font-display font-semibold text-ink mt-1.5">{c.title}</h3>
                <p className="font-mono-label text-[10px] text-ink-3 mt-1">
                  Ward: {c.ward?.name} · Officer: {c.assignedTo?.name || 'Unassigned'}
                </p>
              </div>
              <div className="font-mono-label text-ink-2">
                Priority: <span className="font-semibold text-ink">{c.priorityScore}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
