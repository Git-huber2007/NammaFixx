import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { getComplaintsApi } from '../../api/complaints.api';
import DashboardShell from '../../components/DashboardShell';
import ComplaintCard from '../../components/ComplaintCard';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [recent, setRecent] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getComplaintsApi({ limit: 4 })
      .then((res) => {
        setRecent(res.data?.data?.items || []);
        setTotal(res.data?.data?.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      tag="CITIZEN PORTAL"
      title={`Namaskara, ${user?.name || 'Citizen'}`}
      subtitle={`You have reported ${total} civic ${total === 1 ? 'issue' : 'issues'}.`}
      actions={
        <>
          <Link to="/citizen/new" className="px-4 py-2 text-xs font-medium mi-btn-primary">
            + Report Issue
          </Link>
          <Link to="/citizen/complaints" className="px-4 py-2 text-xs font-medium mi-btn-secondary">
            My Complaints
          </Link>
        </>
      }
    >
      <div className="mi-surface p-6">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--rule)]">
          <h2 className="font-display text-lg font-semibold text-ink">Recent Complaints</h2>
          <span className="font-mono-label text-ink-3">{total} TOTAL</span>
        </div>

        {loading ? (
          <Loader label="Loading your complaints..." />
        ) : recent.length === 0 ? (
          <EmptyState
            title="No complaints submitted yet"
            description="Spot a pothole, broken streetlight, or garbage pile? Report it in under a minute."
            action={
              <Link to="/citizen/new" className="inline-block px-4 py-2 text-xs font-medium mi-btn-primary">
                Report First Issue
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recent.map((c, idx) => (
              <ComplaintCard key={c._id} complaint={c} index={idx} />
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
