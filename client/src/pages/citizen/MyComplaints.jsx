import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { getComplaintsApi } from '../../api/complaints.api';
import DashboardShell from '../../components/DashboardShell';
import ComplaintCard from '../../components/ComplaintCard';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';

export default function MyComplaints() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    getComplaintsApi({ page, limit: 8, status: status || undefined, search: search || undefined })
      .then((res) => setData(res.data?.data || { items: [], total: 0, page: 1, pages: 1 }))
      .catch(() => toast.error('Failed to load complaints.'))
      .finally(() => setLoading(false));
  }, [page, status, search]);

  return (
    <DashboardShell
      tag="CITIZEN ARCHIVE"
      title={`My Complaints (${data.total})`}
      subtitle="Search and track every issue you have submitted."
      actions={
        <Link to="/citizen/new" className="px-4 py-2 text-xs font-medium mi-btn-primary">
          + Report Issue
        </Link>
      }
    >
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
          <option value="SUBMITTED">Submitted</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="CLOSED">Closed</option>
          <option value="REOPENED">Reopened</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {loading ? (
        <Loader label="Loading complaints..." />
      ) : data.items.length === 0 ? (
        <EmptyState
          title="No matching complaints"
          description="Try clearing your search or status filter."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.items.map((c, idx) => (
              <ComplaintCard key={c._id} complaint={c} index={idx} />
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onPageChange={setPage} />
        </>
      )}
    </DashboardShell>
  );
}
