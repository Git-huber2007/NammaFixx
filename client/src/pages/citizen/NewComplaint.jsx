import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  createComplaintApi,
  getNearbyComplaintsApi,
  upvoteComplaintApi,
} from '../../api/complaints.api';
import { useLanguage } from '../../context/LanguageContext';
import DashboardShell from '../../components/DashboardShell';
import MapPicker from '../../components/MapPicker';
import ImageUploader from '../../components/ImageUploader';
import StatusBadge from '../../components/StatusBadge';

const SLA_HOURS = {
  GARBAGE: 24,
  STREETLIGHT: 48,
  WATER_LEAK: 48,
  POTHOLE: 72,
  DRAINAGE: 72,
  OTHER: 96,
};

const DRAFT_KEY = 'nammafix-new-draft';

const CATEGORIES = [
  { value: 'POTHOLE', label: 'Pothole / Road Damage (72h SLA)' },
  { value: 'GARBAGE', label: 'Garbage / Waste (24h SLA)' },
  { value: 'STREETLIGHT', label: 'Streetlight (48h SLA)' },
  { value: 'WATER_LEAK', label: 'Water Leakage (48h SLA)' },
  { value: 'DRAINAGE', label: 'Drainage / Sewage (72h SLA)' },
  { value: 'OTHER', label: 'Other (96h SLA)' },
];

const QUICK_TEMPLATES = [
  {
    label: 'Deep Pothole',
    category: 'POTHOLE',
    title: 'Deep pothole causing traffic hazard',
    description: 'Large pothole on the main carriageway posing a risk to two-wheelers.',
  },
  {
    label: 'Garbage Overflow',
    category: 'GARBAGE',
    title: 'Overflowing garbage bin on street corner',
    description: 'Uncollected waste piling up and blocking the pedestrian footpath.',
  },
  {
    label: 'Dark Streetlight',
    category: 'STREETLIGHT',
    title: 'Streetlight not working at night',
    description: 'Pole light has been off for multiple nights, leaving the stretch dark.',
  },
  {
    label: 'Water Pipe Leak',
    category: 'WATER_LEAK',
    title: 'Continuous drinking water pipe leakage',
    description: 'Clean water leaking onto the road from a damaged supply line.',
  },
  {
    label: 'Blocked Drain',
    category: 'DRAINAGE',
    title: 'Blocked stormwater drain causing waterlogging',
    description: 'Clogged drain is overflowing onto the street.',
  },
];

export default function NewComplaint() {
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [form, setForm] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (saved?.form) return saved.form;
    } catch {
      // ignore invalid draft
    }
    return { title: '', category: 'POTHOLE', description: '', address: '' };
  });
  const [coords, setCoords] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) || 'null');
      if (saved?.coords?.lat && saved?.coords?.lng) return saved.coords;
    } catch {
      // ignore invalid draft
    }
    return { lat: 12.9352, lng: 77.6245 };
  });
  const [files, setFiles] = useState([]);
  const [nearby, setNearby] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    try {
      if (form.title || form.description || form.address) {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ form, coords }));
      }
    } catch {
      // ignore storage quota errors
    }
  }, [form, coords]);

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
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        // ignore
      }
      toast.success(`Complaint ${created.ticketId} submitted!`);
      navigate(`/citizen/complaints/${created._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell
      tag={t('new_tag')}
      title={t('new_title')}
      subtitle={t('new_subtitle')}
    >
      <div className="max-w-3xl mi-surface p-6 sm:p-8">
        <div className="mb-5 pb-4 border-b border-[var(--rule)]">
          <span className="font-mono-label text-[10px] text-ink-3 block mb-2">
            QUICK TEMPLATES (1-TAP FILL)
          </span>
          <div className="flex flex-wrap gap-2">
            {QUICK_TEMPLATES.map((tpl) => (
              <button
                key={tpl.label}
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    category: tpl.category,
                    title: tpl.title,
                    description: tpl.description,
                  }))
                }
                className="px-3 py-1.5 text-xs font-medium mi-btn-secondary"
              >
                + {tpl.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="title" className="block font-mono-label text-ink-2 mb-1.5">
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
              className="w-full px-3.5 py-2.5 text-sm mi-input"
            />
          </div>

          <div>
            <label htmlFor="category" className="block font-mono-label text-ink-2 mb-1.5">
              Category
            </label>
            <select
              id="category"
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3.5 py-2.5 text-sm mi-input"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
            <p className="mt-1.5 font-mono-label text-[10px] text-accent-ink">
              GUARANTEED SLA DEADLINE:{' '}
              {new Date(
                Date.now() + (SLA_HOURS[form.category] || 72) * 60 * 60 * 1000
              ).toLocaleString('en-IN', {
                month: 'short',
                day: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
              })}
            </p>
          </div>

          <div>
            <label htmlFor="description" className="block font-mono-label text-ink-2 mb-1.5">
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
              className="w-full px-3.5 py-2.5 text-sm mi-input"
            />
          </div>

          <div>
            <label htmlFor="address" className="block font-mono-label text-ink-2 mb-1.5">
              Street / Landmark (optional)
            </label>
            <input
              id="address"
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Koramangala 4th Block, Bengaluru"
              className="w-full px-3.5 py-2.5 text-sm mi-input"
            />
          </div>

          <div>
            <label className="block font-mono-label text-ink-2 mb-1.5">
              Pin Location on Map (click anywhere to move pin)
            </label>
            <MapPicker
              lat={coords.lat}
              lng={coords.lng}
              onChange={setCoords}
              onAddressResolve={(addr) => setForm((prev) => ({ ...prev, address: addr }))}
            />
            <p className="mt-1.5 font-mono-label text-[10px] text-ink-3">
              Selected: {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
            </p>
          </div>

          {nearby.length > 0 && (
            <div className="border border-accent bg-paper-2 p-4 space-y-3">
              <div>
                <h2 className="font-mono-label text-accent-ink">
                  Is this the same issue? ({nearby.length} similar nearby within 50m)
                </h2>
                <p className="text-xs text-ink-2 mt-1">
                  Upvoting an existing complaint raises its priority instead of creating a duplicate.
                </p>
              </div>
              <ul className="space-y-2">
                {nearby.map((dup) => (
                  <li
                    key={dup._id}
                    className="flex flex-wrap items-center justify-between gap-2 mi-surface p-3 text-sm"
                  >
                    <div>
                      <span className="font-mono-label text-accent-ink mr-2">{dup.ticketId}</span>
                      <span className="font-medium text-ink">{dup.title}</span>
                      <div className="mt-1.5 flex items-center gap-2">
                        <StatusBadge status={dup.status} />
                        <span className="font-mono-label text-ink-3">{dup.upvoteCount} upvotes</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleUpvoteDuplicate(dup._id)}
                      className="px-3 py-1.5 text-xs font-medium mi-btn-primary"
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
            className="w-full py-2.5 text-sm font-medium mi-btn-primary disabled:opacity-50"
          >
            {submitting ? 'Submitting Complaint...' : 'Submit Complaint'}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
