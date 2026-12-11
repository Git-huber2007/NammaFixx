import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Printer } from 'lucide-react';
import {
  closeComplaintApi,
  getComplaintByIdApi,
  reopenComplaintApi,
} from '../../api/complaints.api';
import DashboardShell from '../../components/DashboardShell';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import SlaTimer from '../../components/SlaTimer';
import MapPicker from '../../components/MapPicker';
import Timeline from '../../components/Timeline';
import CommentsSection from '../../components/CommentsSection';
import BeforeAfterSlider from '../../components/BeforeAfterSlider';
import ShareTicketActions from '../../components/ShareTicketActions';
import TicketQrReceipt from '../../components/TicketQrReceipt';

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
        <p className="text-ink-2">Complaint not found or access denied.</p>
        <Link to="/citizen/complaints" className="text-accent-ink underline text-sm mt-2 inline-block">
          Back to My Complaints
        </Link>
      </div>
    );
  }

  const [lng, lat] = complaint.location?.coordinates || [77.5946, 12.9716];

  return (
    <DashboardShell
      tag={complaint.ticketId}
      title={complaint.title}
      subtitle={`Ward #${complaint.ward?.number} ${complaint.ward?.name} · ${complaint.category?.replace('_', ' ')}`}
      actions={
        <div className="flex flex-wrap gap-2 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium mi-btn-secondary"
          >
            <Printer className="w-3.5 h-3.5" /> Print Receipt
          </button>
          <Link to="/citizen/complaints" className="px-3.5 py-2 text-xs font-medium mi-btn-secondary">
            ← Back to My Complaints
          </Link>
        </div>
      }
    >
      <div className="mi-surface p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <StatusBadge status={complaint.status} />
          <SlaTimer
            slaDeadline={complaint.slaDeadline}
            status={complaint.status}
            escalationLevel={complaint.escalationLevel}
            isEscalated={complaint.isEscalated}
          />
        </div>

        <p className="text-ink-2 text-sm leading-relaxed">{complaint.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[var(--rule)] text-sm">
          <div>
            <span className="font-mono-label text-[10px] text-ink-3 block">Category</span>
            <span className="font-medium text-ink">{complaint.category?.replace('_', ' ')}</span>
          </div>
          <div>
            <span className="font-mono-label text-[10px] text-ink-3 block">Ward</span>
            <span className="font-medium text-ink">
              #{complaint.ward?.number} {complaint.ward?.name}
            </span>
          </div>
          <div>
            <span className="font-mono-label text-[10px] text-ink-3 block">Assigned Officer</span>
            <span className="font-medium text-ink">
              {complaint.assignedTo?.name || 'Pending Admin Assignment'}
            </span>
          </div>
          <div>
            <span className="font-mono-label text-[10px] text-ink-3 block">Upvotes</span>
            <span className="font-mono font-medium text-ink">{complaint.upvoteCount || 0}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--rule)]">
          <ShareTicketActions ticketId={complaint.ticketId} title={complaint.title} />
          <TicketQrReceipt ticketId={complaint.ticketId} />
        </div>

        {complaint.images?.[0]?.url && complaint.resolutionImages?.[0]?.url && (
          <div className="pt-4 border-t border-[var(--rule)]">
            <BeforeAfterSlider
              beforeUrl={complaint.images[0].url}
              afterUrl={complaint.resolutionImages[0].url}
            />
          </div>
        )}

        {complaint.images?.length > 0 && (
          <div className="pt-4 border-t border-[var(--rule)]">
            <h2 className="font-mono-label text-ink-2 mb-2">Submitted Photos</h2>
            <div className="flex flex-wrap gap-3">
              {complaint.images.map((img) => (
                <a key={img.publicId} href={img.url} target="_blank" rel="noreferrer">
                  <img
                    src={img.url}
                    alt="Complaint evidence"
                    className="h-28 w-28 object-cover border border-[var(--rule)]"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        {complaint.resolutionImages?.length > 0 && (
          <div className="pt-4 border-t border-[var(--rule)]">
            <h2 className="font-mono-label text-accent-ink mb-1">
              After Photos (Proof of Fix)
            </h2>
            {complaint.resolutionNote && (
              <p className="text-sm text-ink-2 mb-2">Note: {complaint.resolutionNote}</p>
            )}
            <div className="flex flex-wrap gap-3">
              {complaint.resolutionImages.map((img) => (
                <a
                  key={img.publicId}
                  href={img.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block border border-accent bg-paper-2"
                >
                  <img
                    src={img.url}
                    alt="Resolution proof"
                    className="h-28 w-28 object-cover"
                  />
                  <span className="block px-1.5 py-1 font-mono text-[9px] text-ink-2">
                    VERIFIED · {complaint.resolvedAt ? new Date(complaint.resolvedAt).toLocaleDateString('en-IN') : 'ON-SITE'} · #{complaint.ward?.number}
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        {complaint.images?.length > 0 && complaint.resolutionImages?.length > 0 && (
          <div className="pt-4 border-t border-[var(--rule)]">
            <h2 className="font-mono-label text-accent-ink mb-2">Before / After Comparison</h2>
            <BeforeAfterSlider
              beforeUrl={complaint.images[0].url}
              afterUrl={complaint.resolutionImages[0].url}
            />
          </div>
        )}

        {complaint.rating && (
          <div className="pt-4 border-t border-[var(--rule)] font-mono-label text-emerald-700 dark:text-emerald-400">
            Citizen Rating: {'★'.repeat(complaint.rating)}
            {'☆'.repeat(5 - complaint.rating)} ({complaint.rating}/5)
          </div>
        )}

        <div className="pt-4 border-t border-[var(--rule)]">
          <h2 className="font-mono-label text-ink-2 mb-2">
            Location {complaint.address ? `— ${complaint.address}` : ''}
          </h2>
          <MapPicker lat={lat} lng={lng} readOnly height="220px" />
        </div>
      </div>

      {complaint.status === 'RESOLVED' && (
        <div className="border border-accent bg-paper-2 p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-ink">
            Officer marked this issue as Resolved — please verify
          </h2>

          <div className="flex flex-wrap items-center gap-4">
            <label className="font-mono-label text-ink-2">
              Rate the fix:
              <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="ml-2 px-3 py-1.5 text-sm mi-input"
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
              className="px-4 py-2 text-xs font-medium mi-btn-primary disabled:opacity-50"
            >
              Confirm & Close
            </button>
            <button
              type="button"
              onClick={() => setShowReopen((prev) => !prev)}
              className="px-4 py-2 text-xs font-medium border border-red-600/50 text-red-700 dark:text-red-400 hover:bg-red-600/10"
            >
              Not Fixed? Reopen
            </button>
          </div>

          {showReopen && (
            <form onSubmit={handleReopen} className="pt-3 border-t border-[var(--rule)] space-y-3">
              <input
                type="text"
                required
                placeholder="Explain what is still not fixed..."
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
                className="w-full px-3.5 py-2 text-sm mi-input"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 text-xs font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                Submit Reopen Request
              </button>
            </form>
          )}
        </div>
      )}

      <CommentsSection complaintId={complaint._id} />

      <div className="mi-surface p-6">
        <h2 className="font-display text-lg font-semibold text-ink mb-4">Status Timeline</h2>
        <Timeline history={complaint.history} />
      </div>
    </DashboardShell>
  );
}
