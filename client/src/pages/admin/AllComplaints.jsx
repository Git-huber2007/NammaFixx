import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { getComplaintsApi } from '../../api/complaints.api';
import DashboardShell from '../../components/DashboardShell';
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
    <DashboardShell
      tag="ADMIN REGISTRY"
      title={`All Complaints (${data.total})`}
      subtitle="Filter across every ward or toggle the live Bengaluru map view."
      actions={
        <button
          type="button"
          onClick={() => setShowMap((prev) => !prev)}
          className="px-4 py-2 text-xs font-medium mi-btn-secondary"
        >
          {showMap ? 'List View' : 'Map View'}
        </button>
      }
    >
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Search ticket ID, title, or address..."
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
        <EmptyState title="No complaints found" description="Try adjusting your filters." />
      ) : showMap ? (
        <ComplaintMap complaints={data.items} height="460px" />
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
