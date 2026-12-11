import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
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
import { getPublicScorecardApi } from '../../api/public.api';
import BengaluruSkyline from '../../components/BengaluruSkyline';
import Loader from '../../components/Loader';

export default function Scorecard() {
  const [scorecard, setScorecard] = useState([]);
  const [loading, setLoading] = useState(true);
  const [params] = useSearchParams();
  const wardId = params.get('ward');

  useEffect(() => {
    getPublicScorecardApi()
      .then((res) => setScorecard(res.data?.data?.scorecard || []))
      .catch(() => toast.error('Failed to load Ward Scorecard.'))
      .finally(() => setLoading(false));
  }, []);

  const rows = useMemo(
    () => (wardId ? scorecard.filter((w) => String(w.wardId) === wardId) : scorecard),
    [scorecard, wardId]
  );

  if (loading) return <Loader label="Loading public Ward Scorecard..." />;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-50">
      <BengaluruSkyline
        variant="strip"
        stripHeightClass="h-16 sm:h-20"
        stripOpacityClass="opacity-30"
      />
      <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Public Bangalore Ward Scorecard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Transparent performance metrics across all wards — no login required.
          </p>
          {wardId && (
            <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-sm text-teal-800">
              Showing {rows.length} of {scorecard.length} wards
              <Link to="/scorecard" className="font-semibold underline hover:no-underline">
                Show all
              </Link>
            </p>
          )}
        </div>

        {scorecard.length > 0 && (
          <div className="bg-white rounded-xl border border-slate-200 p-5">
            <h2 className="text-base font-semibold text-slate-900 mb-4">
              Resolution % vs SLA Compliance % by Ward
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scorecard} margin={{ top: 8, right: 16, left: 0, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} />
                  <Tooltip />
                  <Legend verticalAlign="top" height={32} />
                  <Bar dataKey="resolvedPct" name="Resolved %" fill="#0d9488" />
                  <Bar dataKey="slaCompliancePct" name="SLA Compliance %" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3">Ward</th>
                <th className="px-4 py-3">Zone</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Resolved %</th>
                <th className="px-4 py-3">SLA Compliance %</th>
                <th className="px-4 py-3">Avg Resolution (hrs)</th>
                <th className="px-4 py-3">Avg Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((w) => (
                <tr key={w.wardId} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-semibold text-slate-900">
                    #{w.number} {w.name}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{w.zone}</td>
                  <td className="px-4 py-3">{w.total}</td>
                  <td className="px-4 py-3 font-medium text-teal-700">{w.resolvedPct}%</td>
                  <td className="px-4 py-3 font-medium text-blue-700">{w.slaCompliancePct}%</td>
                  <td className="px-4 py-3">{w.avgResolutionHours}h</td>
                  <td className="px-4 py-3">{w.avgRating ? `${w.avgRating} ★` : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
