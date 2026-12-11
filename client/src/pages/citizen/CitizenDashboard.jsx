import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { getComplaintsApi } from '../../api/complaints.api';
import DashboardShell from '../../components/DashboardShell';
import ComplaintCard from '../../components/ComplaintCard';
import EmptyState from '../../components/EmptyState';
import Loader from '../../components/Loader';

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [recent, setRecent] = useState([]);
  const [total, setTotal] = useState(0);
  const [impact, setImpact] = useState({ upvotes: 0, avgRating: null });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getComplaintsApi({ limit: 50 })
      .then((res) => {
        const items = res.data?.data?.items || [];
        setRecent(items.slice(0, 4));
        setTotal(res.data?.data?.total || items.length);
        const upvotes = items.reduce((sum, c) => sum + (c.upvoteCount || 0), 0);
        const rated = items.filter((c) => typeof c.rating === 'number');
        const avgRating =
          rated.length > 0
            ? (rated.reduce((sum, c) => sum + c.rating, 0) / rated.length).toFixed(1)
            : null;
        setImpact({ upvotes, avgRating });
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      tag={t('citizen_tag')}
      title={`Namaskara, ${user?.name || 'Citizen'}`}
      subtitle={`You have reported ${total} civic ${total === 1 ? 'issue' : 'issues'}.`}
      actions={
        <>
          <Link to="/citizen/new" className="px-4 py-2 text-xs font-medium mi-btn-primary">
            {t('citizen_report_btn')}
          </Link>
          <Link to="/citizen/complaints" className="px-4 py-2 text-xs font-medium mi-btn-secondary">
            {t('citizen_my_complaints')}
          </Link>
        </>
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="mi-surface p-4">
          <span className="font-mono-label text-ink-3">{t('citizen_impact_reported')}</span>
          <p className="font-display text-2xl font-bold text-ink mt-1">{total}</p>
        </div>
        <div className="mi-surface p-4">
          <span className="font-mono-label text-ink-3">{t('citizen_impact_upvotes')}</span>
          <p className="font-display text-2xl font-bold text-accent-ink mt-1">{impact.upvotes}</p>
        </div>
        <div className="mi-surface p-4">
          <span className="font-mono-label text-ink-3">{t('citizen_impact_rating')}</span>
          <p className="font-display text-2xl font-bold text-ink mt-1">
            {impact.avgRating ? `${impact.avgRating} ★` : '—'}
          </p>
        </div>
      </div>

      <div className="mi-surface p-6">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--rule)]">
          <h2 className="font-display text-lg font-semibold text-ink">{t('citizen_recent')}</h2>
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
