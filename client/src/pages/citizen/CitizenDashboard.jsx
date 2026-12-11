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
      title={`Namaskara, ${user?.name || 'Citizen'}`}
      subtitle={`You have reported ${total} civic ${total === 1 ? 'issue' : 'issues'}.`}
      actions={
        <>
          <Link
            to="/citizen/new"
            className="px-4 py-2.5 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800"
          >
            + Report Issue
          </Link>
          <Link
            to="/citizen/complaints"
            className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 text-sm font-medium hover:bg-slate-100"
          >
            My Complaints
          </Link>
        </>
      }
    >
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200/80">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Recent Complaints</h2>
        {loading ? (
          <Loader label="Loading your complaints..." />
        ) : recent.length === 0 ? (
          <EmptyState
            title="No complaints submitted yet"
            description="Spot a pothole, broken streetlight, or garbage pile? Report it in under a minute."
            action={
              <Link
                to="/citizen/new"
                className="inline-block px-4 py-2 rounded-lg bg-teal-700 text-white text-sm font-medium hover:bg-teal-800"
              >
                Report First Issue
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recent.map((c) => (
              <ComplaintCard key={c._id} complaint={c} />
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
