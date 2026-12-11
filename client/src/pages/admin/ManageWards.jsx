import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { createWardApi, getWardsApi } from '../../api/admin.api';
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

  if (loading) return <Loader label="Loading wards..." />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Manage Wards</h1>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-6 gap-3"
      >
        <input
          type="text"
          placeholder="Ward Name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="sm:col-span-2 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="number"
          placeholder="Ward #"
          required
          value={form.number}
          onChange={(e) => setForm({ ...form, number: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Zone (e.g. South)"
          required
          value={form.zone}
          onChange={(e) => setForm({ ...form, zone: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="number"
          step="any"
          placeholder="Lng (77.62)"
          required
          value={form.lng}
          onChange={(e) => setForm({ ...form, lng: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="number"
          step="any"
          placeholder="Lat (12.93)"
          required
          value={form.lat}
          onChange={(e) => setForm({ ...form, lat: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={submitting}
          className="sm:col-span-6 sm:w-fit px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-50"
        >
          {submitting ? 'Adding...' : 'Add Ward'}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Ward #</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Zone</th>
              <th className="px-4 py-3">Coordinates (Lng, Lat)</th>
              <th className="px-4 py-3">Assigned Officer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {wards.map((w) => (
              <tr key={w._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium">{w.number}</td>
                <td className="px-4 py-3 font-semibold text-slate-900">{w.name}</td>
                <td className="px-4 py-3">{w.zone}</td>
                <td className="px-4 py-3 text-slate-500">
                  {w.centroid?.coordinates?.[0]}, {w.centroid?.coordinates?.[1]}
                </td>
                <td className="px-4 py-3">
                  {w.officer ? (
                    <span className="text-teal-700 font-medium">{w.officer.name}</span>
                  ) : (
                    <span className="text-amber-600">Unassigned</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
