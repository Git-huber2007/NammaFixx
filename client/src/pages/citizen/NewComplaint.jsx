import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  createComplaintApi,
  getNearbyComplaintsApi,
  upvoteComplaintApi,
} from '../../api/complaints.api';
import MapPicker from '../../components/MapPicker';
import ImageUploader from '../../components/ImageUploader';
import StatusBadge from '../../components/StatusBadge';

const CATEGORIES = [
  { value: 'POTHOLE', label: 'Pothole / Road Damage (72h SLA)' },
  { value: 'GARBAGE', label: 'Garbage / Waste (24h SLA)' },
  { value: 'STREETLIGHT', label: 'Streetlight (48h SLA)' },
  { value: 'WATER_LEAK', label: 'Water Leakage (48h SLA)' },
  { value: 'DRAINAGE', label: 'Drainage / Sewage (72h SLA)' },
  { value: 'OTHER', label: 'Other (96h SLA)' },
];

export default function NewComplaint() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: '',
    category: 'POTHOLE',
    description: '',
    address: '',
  });
  const [coords, setCoords] = useState({ lat: 12.9352, lng: 77.6245 });
  const [files, setFiles] = useState([]);
  const [nearby, setNearby] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  // Check for nearby duplicate complaints within 50m whenever pin or category changes
  useEffect(() => {
    let cancelled = false;
    getNearbyComplaintsApi({ lat: coords.lat, lng: coords.lng, category: form.category })
      .then((res) => {
        if (!cancelled) setNearby(res.data?.data?.duplicates || []);
      })
      .catch(() => {
        if (!cancelled) setNearby([]);
      });
    return () => {
      cancelled = true;
    };
  }, [coords.lat, coords.lng, form.category]);

  const handleUpvoteDuplicate = async (id) => {
    try {
      const res = await upvoteComplaintApi(id);
      toast.success(res.data?.message || 'Upvoted!');
      setNearby((prev) =>
        prev.map((d) =>
          d._id === id ? { ...d, upvoteCount: res.data?.data?.upvoteCount ?? d.upvoteCount } : d
        )
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not upvote.');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.title.trim().length < 5) {
      toast.error('Title must be at least 5 characters.');
      return;
    }
    if (form.description.trim().length < 10) {
      toast.error('Description must be at least 10 characters.');
      return;
    }

    const payload = new FormData();
    payload.append('title', form.title.trim());
    payload.append('category', form.category);
    payload.append('description', form.description.trim());
    payload.append('address', form.address.trim());
    payload.append('lat', String(coords.lat));
    payload.append('lng', String(coords.lng));
    files.forEach((f) => payload.append('images', f));

    setSubmitting(true);
    try {
      const res = await createComplaintApi(payload);
      const created = res.data?.data?.complaint;
      toast.success(`Complaint ${created.ticketId} submitted!`);
      navigate(`/citizen/complaints/${created._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">Report a Civic Issue</h1>
        <p className="text-sm text-slate-500 mt-1">
          Pin the location on the map — we will automatically assign it to the nearest Bangalore Ward Officer.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-slate-700 mb-1">
              Issue Title
            </label>
            <input
              id="title"
              type="text"
              required
              minLength={5}
              maxLength={100}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Large pothole near 80 Feet Road signal"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label htmlFor="category" className="block text-sm font-medium text-slate-700 mb-1">
              Category
            </label>
            <select
              id="category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <textarea
              id="description"
              rows={4}
              required
              minLength={10}
              maxLength={1000}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe the exact problem and any nearby landmarks..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label htmlFor="address" className="block text-sm font-medium text-slate-700 mb-1">
              Street / Landmark (optional)
            </label>
            <input
              id="address"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Koramangala 4th Block, Bengaluru"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Pin Location on Map (click anywhere to move pin)
            </label>
            <MapPicker lat={coords.lat} lng={coords.lng} onChange={setCoords} />
            <p className="mt-1 text-xs text-slate-500">
              Selected: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </p>
          </div>

          {nearby.length > 0 && (
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 space-y-3">
              <div>
                <h2 className="text-sm font-semibold text-amber-900">
                  Is this the same issue? ({nearby.length} similar nearby within 50m)
                </h2>
                <p className="text-xs text-amber-800 mt-0.5">
                  Upvoting an existing complaint raises its priority instead of creating a duplicate.
                </p>
              </div>
              <ul className="space-y-2">
                {nearby.map((dup) => (
                  <li
                    key={dup._id}
                    className="flex flex-wrap items-center justify-between gap-2 bg-white rounded-lg border border-amber-200 p-3 text-sm"
                  >
                    <div>
                      <span className="text-xs font-mono text-slate-500 mr-2">{dup.ticketId}</span>
                      <span className="font-medium text-slate-900">{dup.title}</span>
                      <div className="mt-1 flex items-center gap-2">
                        <StatusBadge status={dup.status} />
                        <span className="text-xs text-slate-500">{dup.upvoteCount} upvotes</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUpvoteDuplicate(dup._id)}
                      className="px-3 py-1.5 rounded-lg bg-teal-600 text-white text-xs font-medium hover:bg-teal-700"
                    >
                      Upvote Instead
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <ImageUploader files={files} onChange={setFiles} />

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-lg bg-teal-600 text-white font-medium text-sm hover:bg-teal-700 disabled:opacity-50 transition"
          >
            {submitting ? 'Submitting Complaint...' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </div>
  );
}
