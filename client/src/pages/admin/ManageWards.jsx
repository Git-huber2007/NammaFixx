import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { createWardApi, getWardsApi } from '../../api/admin.api';
import DashboardShell from '../../components/DashboardShell';
import Loader from '../../components/Loader';

export default function ManageWards() {
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', number: '', zone: '', lng: '', lat: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchWards = async () => {
    try {
      const res = await getWardsApi();
      setWards(res.data?.data?.wards || []);
    } catch {
      toast.error('Failed to load wards.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWards();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createWardApi({
        name: form.name,
        number: Number(form.number),
        zone: form.zone,
        lng: Number(form.lng),
        lat: Number(form.lat),
      });
      toast.success('Ward created!');
      setForm({ name: '', number: '', zone: '', lng: '', lat: '' });
      fetchWards();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create ward.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      tag="WARD DIRECTORY"
      title={`Manage Wards (${wards.length})`}
      subtitle="Add or inspect Bengaluru wards and their GeoJSON centroids."
    >
      {loading ? (
        <Loader label="Loading wards..." />
      ) : (
        <>
          <form
            onSubmit={handleSubmit}
            className="mi-surface p-5 grid grid-cols-1 sm:grid-cols-6 gap-3"
          >
            <input
              type="text"
              placeholder="Ward Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="sm:col-span-2 px-3 py-2 text-sm mi-input"
            />
            <input
              type="number"
              placeholder="Ward #"
              required
              value={form.number}
              onChange={(e) => setForm({ ...form, number: e.target.value })}
              className="px-3 py-2 text-sm mi-input"
            />
            <input
              type="text"
              placeholder="Zone (e.g. South)"
              required
              value={form.zone}
              onChange={(e) => setForm({ ...form, zone: e.target.value })}
              className="px-3 py-2 text-sm mi-input"
            />
            <input
              type="number"
              step="any"
              placeholder="Lng (77.62)"
              required
              value={form.lng}
              onChange={(e) => setForm({ ...form, lng: e.target.value })}
              className="px-3 py-2 text-sm mi-input"
            />
            <input
              type="number"
              step="any"
              placeholder="Lat (12.93)"
              required
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
              className="px-3 py-2 text-sm mi-input"
            />
            <button
              type="submit"
              disabled={submitting}
              className="sm:col-span-6 sm:w-fit px-4 py-2 text-xs font-medium mi-btn-primary disabled:opacity-50"
            >
              {submitting ? 'Adding...' : 'Add Ward'}
            </button>
          </form>

          <div className="mi-surface overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-paper-2 border-b border-[var(--rule)] font-mono-label text-ink-2">
                <tr>
                  <th className="px-4 py-3">Ward #</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Zone</th>
                  <th className="px-4 py-3">Coordinates (Lng, Lat)</th>
                  <th className="px-4 py-3">Assigned Officer</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule)]">
                {wards.map((w) => (
                  <tr key={w._id} className="hover:bg-paper-2/60">
                    <td className="px-4 py-3 font-mono">{w.number}</td>
                    <td className="px-4 py-3 font-medium text-ink">{w.name}</td>
                    <td className="px-4 py-3 text-ink-2">{w.zone}</td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-3">
                      {w.centroid?.coordinates?.[0]}, {w.centroid?.coordinates?.[1]}
                    </td>
                    <td className="px-4 py-3">
                      {w.officer ? (
                        <span className="text-ink font-medium">{w.officer.name}</span>
                      ) : (
                        <span className="font-mono-label text-accent-ink">Unassigned</span>
                      )}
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
