import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getComplaintsApi } from '../../api/complaints.api';
import { getOfficerStatsApi } from '../../api/officer.api';
import { useAuth } from '../../context/AuthContext';
import DashboardShell from '../../components/DashboardShell';
import ComplaintCard from '../../components/ComplaintCard';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';

export default function OfficerDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    getOfficerStatsApi()
      .then((res) => setStats(res.data?.data))
      .catch(() => {});
  }, []);

  useEffect(() => {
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

  return (
    <DashboardShell
      tag="WARD OFFICER QUEUE"
      title="Ward Priority Queue"
      subtitle={`Namaskara, ${user?.name}. Complaints in your ward sorted by priority score (${data.total} total).`}
    >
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
