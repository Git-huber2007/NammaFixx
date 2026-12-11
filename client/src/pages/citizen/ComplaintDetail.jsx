import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  closeComplaintApi,
  getComplaintByIdApi,
  reopenComplaintApi,
} from '../../api/complaints.api';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import MapPicker from '../../components/MapPicker';
import Timeline from '../../components/Timeline';
import CommentsSection from '../../components/CommentsSection';

export default function ComplaintDetail() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [reopenReason, setReopenReason] = useState('');
  const [showReopen, setShowReopen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const fetchComplaint = useCallback(() => {
    getComplaintByIdApi(id)
      .then((res) => setComplaint(res.data?.data?.complaint))
      .catch((err) => toast.error(err.response?.data?.message || 'Failed to load complaint.'))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    fetchComplaint();
  }, [fetchComplaint]);

  const handleClose = async () => {
    setSubmitting(true);
    try {
      const res = await closeComplaintApi(id, rating);
      setComplaint(res.data?.data?.complaint);
      toast.success('Complaint closed. Thank you for rating!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not close complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReopen = async (e) => {
    e.preventDefault();
    if (reopenReason.trim().length < 3) {
      toast.error('Please explain why the issue is not fixed.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await reopenComplaintApi(id, reopenReason.trim());
      setComplaint(res.data?.data?.complaint);
      setShowReopen(false);
      setReopenReason('');
      toast.success('Complaint reopened with half SLA.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not reopen complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Loader label="Loading complaint details..." />;
  if (!complaint) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-slate-600">Complaint not found or access denied.</p>
        <Link to="/citizen/complaints" className="text-teal-700 underline text-sm mt-2 inline-block">
          Back to My Complaints
        </Link>
      </div>
    );
  }

  const [lng, lat] = complaint.location?.coordinates || [77.5946, 12.9716];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <Link to="/citizen/complaints" className="text-sm text-teal-700 hover:underline">
        ← Back to My Complaints
      </Link>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs font-mono text-slate-500">{complaint.ticketId}</span>
            <h1 className="text-2xl font-bold text-slate-900 mt-0.5">{complaint.title}</h1>
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <p className="text-slate-700 text-sm leading-relaxed">{complaint.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-sm">
          <div>
            <span className="text-slate-400 block text-xs">Category</span>
            <span className="font-medium text-slate-800">{complaint.category?.replace('_', ' ')}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-xs">Ward</span>
            <span className="font-medium text-slate-800">
              #{complaint.ward?.number} {complaint.ward?.name}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-xs">Assigned Officer</span>
            <span className="font-medium text-slate-800">
              {complaint.assignedTo?.name || 'Pending Admin Assignment'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-xs">Upvotes</span>
            <span className="font-medium text-slate-800">{complaint.upvoteCount || 0}</span>
          </div>
        </div>

        {complaint.images?.length > 0 && (
          <div className="pt-3 border-t border-slate-100">
            <h2 className="text-sm font-semibold text-slate-800 mb-2">Submitted Photos</h2>
            <div className="flex flex-wrap gap-3">
              {complaint.images.map((img) => (
                <a key={img.publicId} href={img.url} target="_blank" rel="noreferrer">
                  <img
                    src={img.url}
                    alt="Complaint evidence"
                    className="h-28 w-28 object-cover rounded-lg border border-slate-200"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        {complaint.resolutionImages?.length > 0 && (
          <div className="pt-3 border-t border-slate-100">
            <h2 className="text-sm font-semibold text-teal-800 mb-1">
              After Photos (Proof of Fix)
            </h2>
            {complaint.resolutionNote && (
              <p className="text-sm text-slate-600 mb-2">Note: {complaint.resolutionNote}</p>
            )}
            <div className="flex flex-wrap gap-3">
              {complaint.resolutionImages.map((img) => (
                <a key={img.publicId} href={img.url} target="_blank" rel="noreferrer">
                  <img
                    src={img.url}
                    alt="Resolution proof"
                    className="h-28 w-28 object-cover rounded-lg border border-teal-200"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        {complaint.rating && (
          <div className="pt-3 border-t border-slate-100 text-sm text-emerald-700 font-medium">
            Citizen Rating: {'★'.repeat(complaint.rating)}
            {'☆'.repeat(5 - complaint.rating)} ({complaint.rating}/5)
          </div>
        )}

        <div className="pt-3 border-t border-slate-100">
          <h2 className="text-sm font-semibold text-slate-800 mb-2">
            Location {complaint.address ? `— ${complaint.address}` : ''}
          </h2>
          <MapPicker lat={lat} lng={lng} readOnly height="220px" />
        </div>
      </div>

      {complaint.status === 'RESOLVED' && (
        <div className="bg-teal-50 rounded-xl border border-teal-200 p-6 space-y-4">
          <h2 className="text-lg font-semibold text-teal-900">
            Officer marked this issue as Resolved — please verify
          </h2>

          <div className="flex flex-wrap items-center gap-4">
            <label className="text-sm font-medium text-teal-900">
              Rate the fix:
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="ml-2 rounded-lg border border-teal-300 bg-white px-3 py-1.5 text-sm"
              >
                {[5, 4, 3, 2, 1].map((r) => (
                  <option key={r} value={r}>
                    {r} ★
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              disabled={submitting}
              onClick={handleClose}
              className="px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-50"
            >
              Confirm & Close
            </button>
            <button
              type="button"
              onClick={() => setShowReopen((prev) => !prev)}
              className="px-4 py-2 rounded-lg border border-red-300 text-red-700 bg-white text-sm font-medium hover:bg-red-50"
            >
              Not Fixed? Reopen
            </button>
          </div>

          {showReopen && (
            <form onSubmit={handleReopen} className="pt-3 border-t border-teal-200 space-y-3">
              <input
                type="text"
                required
                placeholder="Explain what is still not fixed..."
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50"
              >
                Submit Reopen Request
              </button>
            </form>
          )}
        </div>
      )}

      <CommentsSection complaintId={complaint._id} />

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-4">Status Timeline</h2>
        <Timeline history={complaint.history} />
      </div>
    </div>
  );
}
