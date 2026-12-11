import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getComplaintsApi } from '../../api/complaints.api';
import { getOfficerStatsApi } from '../../api/officer.api';
import { useAuth } from '../../context/AuthContext';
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
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h1 className="text-2xl font-bold text-slate-900">Ward Priority Queue</h1>
        <p className="text-sm text-slate-600 mt-1">
          Welcome, {user?.name}. Showing complaints in your ward sorted by priority score ({data.total} total).
        </p>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <span className="text-xs text-slate-500">Open in Ward</span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.openCount}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <span className="text-xs text-slate-500">Overdue</span>
            <p className="text-2xl font-bold text-red-600 mt-1">{stats.overdueCount}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <span className="text-xs text-slate-500">Resolved This Week</span>
            <p className="text-2xl font-bold text-teal-700 mt-1">{stats.resolvedThisWeek}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <span className="text-xs text-slate-500">Avg Resolution</span>
            <p className="text-2xl font-bold text-slate-900 mt-1">{stats.avgResolutionHours}h</p>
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
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
        />
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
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
            {data.items.map((c) => (
              <ComplaintCard key={c._id} complaint={c} basePath="/officer/complaints" />
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
