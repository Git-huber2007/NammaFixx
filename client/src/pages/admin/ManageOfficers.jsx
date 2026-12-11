import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  createOfficerApi,
  getOfficersApi,
  getWardsApi,
  updateUserStatusApi,
} from '../../api/admin.api';
import Loader from '../../components/Loader';

export default function ManageOfficers() {
  const [officers, setOfficers] = useState([]);
  const [wards, setWards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', wardId: '' });
  const [submitting, setSubmitting] = useState(false);

  const loadData = async () => {
    try {
      const [offRes, wardRes] = await Promise.all([getOfficersApi(), getWardsApi()]);
      setOfficers(offRes.data?.data?.officers || []);
      setWards(wardRes.data?.data?.wards || []);
    } catch {
      toast.error('Failed to load officers or wards.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createOfficerApi(form);
      toast.success('Ward Officer created!');
      setForm({ name: '', email: '', phone: '', password: '', wardId: '' });
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create officer.');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleStatus = async (officer) => {
    try {
      await updateUserStatusApi(officer._id, !officer.isActive);
      toast.success(`Officer ${officer.isActive ? 'deactivated' : 'activated'}.`);
      loadData();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status.');
    }
  };

  if (loading) return <Loader label="Loading officers..." />;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-2xl font-bold text-slate-900">Manage Ward Officers</h1>

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-xl border border-slate-200 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
      >
        <input
          type="text"
          placeholder="Officer Name"
          required
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="email"
          placeholder="Email"
          required
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <input
          type="password"
          placeholder="Temp Password (6+)"
          required
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <select
          required
          value={form.wardId}
          onChange={(e) => setForm({ ...form, wardId: e.target.value })}
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
        >
          <option value="">Select Ward</option>
          {wards.map((w) => (
            <option key={w._id} value={w._id}>
              #{w.number} — {w.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={submitting}
          className="px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-50"
        >
          {submitting ? 'Creating...' : 'Create Officer'}
        </button>
      </form>

      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600 border-b border-slate-200">
            <tr>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Ward</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {officers.map((off) => (
              <tr key={off._id} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-medium text-slate-900">{off.name}</td>
                <td className="px-4 py-3 text-slate-600">{off.email}</td>
                <td className="px-4 py-3">
                  {off.ward ? `#${off.ward.number} ${off.ward.name}` : '—'}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      off.isActive ? 'bg-teal-50 text-teal-700' : 'bg-red-50 text-red-700'
                    }`}
                  >
                    {off.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleStatus(off)}
                    className="text-xs font-medium text-slate-700 underline hover:text-teal-700"
                  >
                    {off.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
