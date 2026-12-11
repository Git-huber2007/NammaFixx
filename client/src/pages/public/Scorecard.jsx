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
import { Download, Printer } from 'lucide-react';
import { getPublicScorecardApi } from '../../api/public.api';
import { useLanguage } from '../../context/LanguageContext';
import { downloadCsv } from '../../utils/csvExport';
import DashboardShell from '../../components/DashboardShell';
import CivicHeatmap from '../../components/CivicHeatmap';
import WardComparison from '../../components/WardComparison';
import SlaRulesPanel from '../../components/SlaRulesPanel';
import Loader from '../../components/Loader';

function getWardGrade(w) {
  if (!w || w.total === 0) return '—';
  const score = w.slaCompliancePct * 0.6 + w.resolvedPct * 0.4;
  if (score >= 90) return 'A+';
  if (score >= 75) return 'A';
  if (score >= 55) return 'B';
  return 'Needs Action';
}

export default function Scorecard() {
  const { t } = useLanguage();
  const [scorecard, setScorecard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [zoneFilter, setZoneFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('number');

  useEffect(() => {
    getPublicScorecardApi()
      .then((res) => setScorecard(res.data?.data?.scorecard || []))
      .catch(() => toast.error('Failed to load Ward Scorecard.'))
      .finally(() => setLoading(false));
  }, []);

  const zones = [...new Set(scorecard.map((w) => w.zone).filter(Boolean))].sort();

  const filtered = scorecard
    .filter((w) => {
      if (zoneFilter !== 'ALL' && w.zone !== zoneFilter) return false;
      return `${w.number} ${w.name} ${w.zone}`.toLowerCase().includes(search.toLowerCase());
    })
    .sort((a, b) => {
      if (sortBy === 'resolved') return b.resolvedPct - a.resolvedPct;
      if (sortBy === 'sla') return b.slaCompliancePct - a.slaCompliancePct;
      if (sortBy === 'total') return b.total - a.total;
      if (sortBy === 'rating') return (b.avgRating || 0) - (a.avgRating || 0);
      return a.number - b.number;
    });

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
      tag={t('scorecard_tag')}
      title={t('scorecard_title')}
      subtitle={t('scorecard_subtitle')}
      actions={
        <div className="flex flex-wrap gap-2 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search ward or #..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3.5 py-2 text-sm mi-input flex-1 sm:w-44"
          />
          <select
            aria-label="Filter by zone"
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="px-3 py-2 text-xs mi-input"
          >
            <option value="ALL">All Zones</option>
            {zones.map((z) => (
              <option key={z} value={z}>
                {z}
              </option>
            ))}
          </select>
          <select
            aria-label="Sort wards"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 text-xs mi-input"
          >
            <option value="number">Sort: Ward #</option>
            <option value="total">Sort: Most Issues</option>
            <option value="resolved">Sort: Resolved %</option>
            <option value="sla">Sort: SLA %</option>
            <option value="rating">Sort: Rating</option>
          </select>
          <button
            type="button"
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium mi-btn-secondary disabled:opacity-50 print:hidden"
          >
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium mi-btn-secondary print:hidden"
          >
            <Printer className="w-3.5 h-3.5" /> Print Report
          </button>
        </div>
      }
    >
      {loading ? (
        <Loader label="Loading public Ward Scorecard..." />
      ) : (
        <>
          {scorecard.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {(() => {
                const active = scorecard.filter((w) => w.total > 0);
                const avgSla = active.length
                  ? (active.reduce((s, w) => s + w.slaCompliancePct, 0) / active.length).toFixed(1)
                  : '100.0';
                const avgRes = active.length
                  ? (active.reduce((s, w) => s + w.resolvedPct, 0) / active.length).toFixed(1)
                  : '0.0';
                const trustScore = Math.round(Number(avgSla) * 0.6 + Number(avgRes) * 0.4);
                return (
                  <>
                    <div className="mi-surface p-4">
                      <span className="font-mono-label text-ink-3">CIVIC TRUST INDEX</span>
                      <p className="font-display text-2xl font-bold text-accent-ink mt-1">
                        {trustScore} <span className="text-sm font-mono text-ink-3">/ 100</span>
                      </p>
                    </div>
                    <div className="mi-surface p-4">
                      <span className="font-mono-label text-ink-3">ACTIVE WARDS SLA AVG</span>
                      <p className="font-display text-2xl font-bold text-ink mt-1">{avgSla}%</p>
                    </div>
                    <div className="mi-surface p-4">
                      <span className="font-mono-label text-ink-3">ACTIVE WARDS RESOLVED AVG</span>
                      <p className="font-display text-2xl font-bold text-ink mt-1">{avgRes}%</p>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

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

          <WardComparison scorecard={scorecard} />
          <SlaRulesPanel />
          <CivicHeatmap />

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
                  <th className="px-4 py-3">Grade</th>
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
                    <td className="px-4 py-3 font-mono font-semibold text-ink">
                      {getWardGrade(w)}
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
