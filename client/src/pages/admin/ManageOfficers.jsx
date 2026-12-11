import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import {
  createOfficerApi,
  getOfficersApi,
  getWardsApi,
  updateUserStatusApi,
} from '../../api/admin.api';
import DashboardShell from '../../components/DashboardShell';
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

  return (
    <DashboardShell
      tag="PERSONNEL"
      title={`Manage Ward Officers (${officers.length})`}
      subtitle="Create ward officers and activate or deactivate accounts."
    >
      {loading ? (
        <Loader label="Loading officers..." />
      ) : (
        <>
          <form
            onSubmit={handleCreate}
            className="mi-surface p-5 grid grid-cols-1 sm:grid-cols-5 gap-3"
          >
            <input
              type="text"
              placeholder="Officer Name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="px-3 py-2 text-sm mi-input"
            />
            <input
              type="email"
              placeholder="Email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="px-3 py-2 text-sm mi-input"
            />
            <input
              type="password"
              placeholder="Temp Password (6+)"
              required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="px-3 py-2 text-sm mi-input"
            />
            <select
              required
              value={form.wardId}
              onChange={(e) => setForm({ ...form, wardId: e.target.value })}
              className="px-3 py-2 text-sm mi-input"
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
              className="px-4 py-2 text-xs font-medium mi-btn-primary disabled:opacity-50"
            >
              {submitting ? 'Creating...' : 'Create Officer'}
            </button>
          </form>

          <div className="mi-surface overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-paper-2 border-b border-[var(--rule)] font-mono-label text-ink-2">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Ward</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--rule)]">
                {officers.map((off) => (
                  <tr key={off._id} className="hover:bg-paper-2/60">
                    <td className="px-4 py-3 font-medium text-ink">{off.name}</td>
                    <td className="px-4 py-3 text-ink-2">{off.email}</td>
                    <td className="px-4 py-3">
                      {off.ward ? `#${off.ward.number} ${off.ward.name}` : '—'}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2 py-0.5 font-mono-label border ${
                          off.isActive
                            ? 'border-emerald-600/40 bg-emerald-600/10 text-emerald-700 dark:text-emerald-400'
                            : 'border-red-600/40 bg-red-600/10 text-red-700 dark:text-red-400'
                        }`}
                      >
                        {off.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => toggleStatus(off)}
                        className="font-mono-label text-accent-ink hover:underline"
                      >
                        {off.isActive ? 'Deactivate' : 'Activate'}
                      </button>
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
