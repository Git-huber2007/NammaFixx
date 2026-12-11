import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { getAdminAnalyticsApi } from '../../api/admin.api';
import { downloadCsv } from '../../utils/csvExport';
import DashboardShell from '../../components/DashboardShell';
import CivicHeatmap from '../../components/CivicHeatmap';
import Loader from '../../components/Loader';

const PIE_COLORS = ['#e8481f', '#17140f', '#0f766e', '#d97706', '#6b6355', '#b22d0c', '#4d463b'];

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminAnalyticsApi()
      .then((res) => setAnalytics(res.data?.data))
      .catch(() => toast.error('Failed to load analytics.'))
      .finally(() => setLoading(false));
  }, []);

  const handleExportAnalytics = () => {
    if (!analytics) return;
    downloadCsv(
      'nammafix-admin-analytics.csv',
      ['Ward', 'Complaint Count'],
      (analytics.byWard || []).map((w) => [w.ward, w.count])
    );
    toast.success('Analytics exported as CSV.');
  };

  return (
    <DashboardShell
      tag="ADMIN COMMAND CENTER"
      title="Citywide Analytics"
      subtitle="Live telemetry across all 198 Bengaluru wards, SLA compliance, and escalations."
      actions={
        <>
          <button
            type="button"
            disabled={!analytics}
            onClick={handleExportAnalytics}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium mi-btn-secondary disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <Link to="/admin/complaints" className="px-3.5 py-2 text-xs font-medium mi-btn-primary">
            All Complaints
          </Link>
          <Link
            to="/admin/escalated"
            className="px-3.5 py-2 text-xs font-medium bg-accent text-white hover:opacity-90"
          >
            Escalated Queue
          </Link>
          <Link to="/admin/wards" className="px-3.5 py-2 text-xs font-medium mi-btn-secondary">
            Wards
          </Link>
          <Link to="/admin/officers" className="px-3.5 py-2 text-xs font-medium mi-btn-secondary">
            Officers
          </Link>
        </>
      }
    >
      {loading ? (
        <Loader label="Loading admin analytics..." />
      ) : (
        analytics && (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="mi-surface p-4">
                <span className="font-mono-label text-ink-3">Total Complaints</span>
                <p className="font-display text-2xl font-bold text-ink mt-1">{analytics.total}</p>
              </div>
              <div className="mi-surface p-4">
                <span className="font-mono-label text-ink-3">Escalated (Breached)</span>
                <p className="font-display text-2xl font-bold text-accent-ink mt-1">
                  {analytics.breached}
                </p>
              </div>
              <div className="mi-surface p-4">
                <span className="font-mono-label text-ink-3">SLA Breach %</span>
                <p className="font-display text-2xl font-bold text-ink mt-1">
                  {analytics.slaBreachPct}%
                </p>
              </div>
              <div className="mi-surface p-4">
                <span className="font-mono-label text-ink-3">Avg Resolution Time</span>
                <p className="font-display text-2xl font-bold text-ink mt-1">
                  {analytics.avgResolutionHours}h
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="mi-surface p-5">
                <h2 className="font-mono-label text-ink-2 mb-3">Complaints by Ward</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.byWard}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--rule)" />
                      <XAxis dataKey="ward" tick={{ fontSize: 11, fill: 'var(--ink-2)' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--ink-2)' }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#e8481f" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mi-surface p-5">
                <h2 className="font-mono-label text-ink-2 mb-3">Complaints by Status</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={analytics.byStatus}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius={85}
                        label
                      >
                        {analytics.byStatus.map((entry, idx) => (
                          <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mi-surface p-5">
                <h2 className="font-mono-label text-ink-2 mb-3">Complaints by Category</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analytics.byCategory}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--rule)" />
                      <XAxis dataKey="category" tick={{ fontSize: 11, fill: 'var(--ink-2)' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--ink-2)' }} />
                      <Tooltip />
                      <Bar dataKey="count" fill="#17140f" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="mi-surface p-5">
                <h2 className="font-mono-label text-ink-2 mb-3">30-Day Trend</h2>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analytics.trend30Days}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--rule)" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: 'var(--ink-2)' }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: 'var(--ink-2)' }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="count" stroke="#e8481f" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <CivicHeatmap title="Citywide Hotspot Heatmap" />
          </>
        )
      )}
    </DashboardShell>
  );
}
