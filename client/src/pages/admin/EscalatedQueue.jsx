import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getComplaintsApi } from '../../api/complaints.api';
import { runEscalationCheckApi } from '../../api/admin.api';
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
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Escalated Complaints Queue</h1>
          <p className="text-sm text-slate-600 mt-1">
            Sorted by escalation level, then oldest first.
          </p>
        </div>
        <button
          type="button"
          disabled={running}
          onClick={handleRunEscalation}
          className="w-fit px-4 py-2.5 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50"
        >
          {running ? 'Running Check...' : 'Run Escalation Check (Demo)'}
        </button>
      </div>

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
              className="bg-white rounded-xl border border-red-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono text-slate-500">{c.ticketId}</span>
                  <StatusBadge status={c.status} />
                  <SlaTimer
                    slaDeadline={c.slaDeadline}
                    status={c.status}
                    escalationLevel={c.escalationLevel}
                    isEscalated={c.isEscalated}
                  />
                </div>
                <h3 className="font-semibold text-slate-900 mt-1">{c.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Ward: {c.ward?.name} • Officer: {c.assignedTo?.name || 'Unassigned'}
                </p>
              </div>
              <div className="text-xs text-slate-500">
                Priority: <span className="font-semibold text-slate-800">{c.priorityScore}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
