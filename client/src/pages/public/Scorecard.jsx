import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download } from 'lucide-react';
import { getPublicScorecardApi } from '../../api/public.api';
import { downloadCsv } from '../../utils/csvExport';
import DashboardShell from '../../components/DashboardShell';
import Loader from '../../components/Loader';

export default function Scorecard() {
  const [scorecard, setScorecard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    getPublicScorecardApi()
      .then((res) => setScorecard(res.data?.data?.scorecard || []))
      .catch(() => toast.error('Failed to load Ward Scorecard.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = scorecard.filter((w) =>
    `${w.number} ${w.name} ${w.zone}`.toLowerCase().includes(search.toLowerCase())
  );

  const handleExportCsv = () => {
    downloadCsv(
      'nammafix-ward-scorecard.csv',
      ['Ward #', 'Ward Name', 'Zone', 'Total', 'Resolved %', 'SLA Compliance %', 'Avg Resolution (hrs)', 'Avg Rating'],
      filtered.map((w) => [
        w.number,
        w.name,
        w.zone,
        w.total,
        w.resolvedPct,
        w.slaCompliancePct,
        w.avgResolutionHours,
        w.avgRating ?? '',
      ])
    );
    toast.success('Scorecard exported as CSV.');
  };

  return (
    <DashboardShell
      tag="PUBLIC ACCOUNTABILITY"
      title="Bengaluru Ward Scorecard"
      subtitle="Transparent performance metrics across all wards — no login required."
      actions={
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Filter ward or zone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3.5 py-2 text-sm mi-input flex-1 sm:w-56"
          />
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium mi-btn-secondary disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      }
    >
      {loading ? (
        <Loader label="Loading public Ward Scorecard..." />
      ) : (
        <>
          {filtered.length > 0 && (
            <div className="mi-surface p-5">
              <h2 className="font-mono-label text-ink-2 mb-4">
                Resolution % vs SLA Compliance % (Top 20 Shown)
              </h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filtered.slice(0, 20)} margin={{ top: 8, right: 16, left: 0, bottom: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--rule)" />
                    <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--ink-2)' }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: 'var(--ink-2)' }} />
                    <Tooltip />
                    <Legend verticalAlign="top" height={32} />
                    <Bar dataKey="resolvedPct" name="Resolved %" fill="#e8481f" />
                    <Bar dataKey="slaCompliancePct" name="SLA Compliance %" fill="#17140f" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          <div className="mi-surface overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-paper-2 border-b border-[var(--rule)] font-mono-label text-ink-2">
                <tr>
                  <th className="px-4 py-3">Ward</th>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Resolved %</th>
                  <th className="px-4 py-3">SLA Compliance %</th>
                  <th className="px-4 py-3">Avg Resolution</th>
                  <th className="px-4 py-3">Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule)]">
                {filtered.map((w) => (
                  <tr key={w.wardId} className="hover:bg-paper-2/60 transition-colors">
                    <td className="px-4 py-3 font-medium text-ink">
                      <span className="font-mono text-xs text-ink-3 mr-1.5">#{w.number}</span>
                      {w.name}
                    </td>
                    <td className="px-4 py-3 text-ink-2">{w.zone}</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{w.total}</td>
                    <td className="px-4 py-3 font-mono font-semibold text-accent-ink tabular-nums">
                      {w.resolvedPct}%
                    </td>
                    <td className="px-4 py-3 font-mono tabular-nums">{w.slaCompliancePct}%</td>
                    <td className="px-4 py-3 font-mono tabular-nums">{w.avgResolutionHours}h</td>
                    <td className="px-4 py-3 font-mono">
                      {w.avgRating ? `${w.avgRating} ★` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </DashboardShell>
  );
}
