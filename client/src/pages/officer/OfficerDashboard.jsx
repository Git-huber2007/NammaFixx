import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { AlertTriangle, ArrowRight, Copy, RefreshCw } from 'lucide-react';
import { getComplaintsApi } from '../../api/complaints.api';
import { getOfficerStatsApi } from '../../api/officer.api';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import DashboardShell from '../../components/DashboardShell';
import ComplaintCard from '../../components/ComplaintCard';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';

export default function OfficerDashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const loadQueue = useCallback(() => {
    setLoading(true);
    getComplaintsApi({
      page,
      limit: 10,
      sort: 'priority',
      status: status || undefined,
      search: search || undefined,
    })
      .then((res) => setData(res.data?.data || { items: [], total: 0, page: 1, pages: 1 }))
      .catch(() => toast.error('Failed to load ward queue.'))
      .finally(() => setLoading(false));
  }, [page, status, search]);

  useEffect(() => {
    getOfficerStatsApi()
      .then((res) => setStats(res.data?.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadQueue();
  }, [loadQueue]);

  useEffect(() => {
    if (!autoRefresh) return undefined;
    const timer = setInterval(loadQueue, 30000);
    return () => clearInterval(timer);
  }, [autoRefresh, loadQueue]);

  const handleCopyShiftSummary = async () => {
    const topIds = data.items
      .slice(0, 5)
      .map((c) => `${c.ticketId} (${c.status})`)
      .join(', ');
    const summary = `NammaFix Ward Shift Summary — ${user?.name || 'Officer'}\nOpen: ${stats?.openCount ?? 0} | Overdue: ${stats?.overdueCount ?? 0} | Resolved (7d): ${stats?.resolvedThisWeek ?? 0}\nTop Priority: ${topIds || 'None'}`;
    try {
      await navigator.clipboard.writeText(summary);
      toast.success('Shift summary copied!');
    } catch {
      toast.error('Could not copy summary.');
    }
  };

  const urgentTicket = data.items.find((c) => {
    if (!c.slaDeadline || ['RESOLVED', 'CLOSED', 'REJECTED'].includes(c.status)) return false;
    const msLeft = new Date(c.slaDeadline).getTime() - Date.now();
    return msLeft <= 4 * 60 * 60 * 1000;
  });

  return (
    <DashboardShell
      tag={t('officer_tag')}
      title={t('officer_title')}
      subtitle={`Namaskara, ${user?.name}. Complaints in your ward sorted by priority score (${data.total} total).`}
      actions={
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setAutoRefresh((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border ${
              autoRefresh
                ? 'bg-ink text-paper border-ink'
                : 'mi-btn-secondary'
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-spin' : ''}`} />
            {autoRefresh ? 'LIVE 30s ON' : 'Live 30s'}
          </button>
          <button
            type="button"
            onClick={handleCopyShiftSummary}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium mi-btn-secondary"
          >
            <Copy className="w-3.5 h-3.5" /> Copy Shift Summary
          </button>
        </div>
      }
    >
      {urgentTicket && (
        <div className="border-l-4 border-[var(--accent)] mi-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-accent-ink shrink-0 mt-0.5" />
            <div>
              <span className="font-mono-label text-[10px] text-accent-ink block">
                URGENT SLA DIGEST · {urgentTicket.ticketId}
              </span>
              <p className="text-sm font-semibold text-ink">{urgentTicket.title}</p>
            </div>
          </div>
          <Link
            to={`/officer/complaints/${urgentTicket._id}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium mi-btn-primary shrink-0"
          >
            Resolve / Update <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="mi-surface p-4">
            <span className="font-mono-label text-ink-3">Open in Ward</span>
            <p className="font-display text-2xl font-bold text-ink mt-1">{stats.openCount}</p>
          </div>
          <div className="mi-surface p-4">
            <span className="font-mono-label text-ink-3">Overdue</span>
            <p className="font-display text-2xl font-bold text-accent-ink mt-1">
              {stats.overdueCount}
            </p>
          </div>
          <div className="mi-surface p-4">
            <span className="font-mono-label text-ink-3">Resolved This Week</span>
            <p className="font-display text-2xl font-bold text-ink mt-1">
              {stats.resolvedThisWeek}
            </p>
          </div>
          <div className="mi-surface p-4">
            <span className="font-mono-label text-ink-3">Avg Resolution</span>
            <p className="font-display text-2xl font-bold text-ink mt-1">
              {stats.avgResolutionHours}h
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search by ticket ID or title..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="flex-1 px-3.5 py-2 text-sm mi-input"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2 text-sm mi-input"
        >
          <option value="">All Statuses</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="REOPENED">Reopened</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <Loader label="Loading ward queue..." />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="No complaints in queue"
          description="Your ward has no complaints matching this filter."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.items.map((c, idx) => (
              <ComplaintCard key={c._id} complaint={c} basePath="/officer/complaints" index={idx} />
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onPageChange={setPage} />
        </>
      )}
    </DashboardShell>
  );
}
