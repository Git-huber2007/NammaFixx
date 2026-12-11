import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getComplaintsApi } from '../../api/complaints.api';
import ComplaintCard from '../../components/ComplaintCard';
import ComplaintMap from '../../components/ComplaintMap';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';
import Pagination from '../../components/Pagination';

export default function AllComplaints() {
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    setLoading(true);
    getComplaintsApi({ page, limit: 12, status: status || undefined, search: search || undefined })
      .then((res) => setData(res.data?.data || { items: [], total: 0, page: 1, pages: 1 }))
      .catch(() => toast.error('Failed to load complaints.'))
      .finally(() => setLoading(false));
  }, [page, status, search]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">All Complaints ({data.total})</h1>
        <button
          type="button"
          onClick={() => setShowMap((prev) => !prev)}
          className="w-fit px-4 py-2 rounded-lg border border-slate-300 bg-white text-sm font-medium hover:bg-slate-100"
        >
          {showMap ? 'List View' : 'Map View'}
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search ticket ID, title, or address..."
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
        <EmptyState title="No complaints found" description="Try adjusting your filters." />
      ) : showMap ? (
        <ComplaintMap complaints={data.items} height="460px" />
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
