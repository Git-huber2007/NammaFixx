import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  assignComplaintApi,
  getComplaintByIdApi,
  resolveComplaintApi,
  updateComplaintStatusApi,
} from '../../api/complaints.api';
import { getOfficersApi } from '../../api/admin.api';
import { useAuth } from '../../context/AuthContext';
import DashboardShell from '../../components/DashboardShell';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import SlaTimer from '../../components/SlaTimer';
import MapPicker from '../../components/MapPicker';
import ImageUploader from '../../components/ImageUploader';
import Timeline from '../../components/Timeline';
import CommentsSection from '../../components/CommentsSection';
import BeforeAfterSlider from '../../components/BeforeAfterSlider';

export default function OfficerComplaintDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [officers, setOfficers] = useState([]);
  const [selectedOfficerId, setSelectedOfficerId] = useState('');

  const [resolutionNote, setResolutionNote] = useState('');
  const [afterFiles, setAfterFiles] = useState([]);

  const [showReject, setShowReject] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  const fetchComplaint = useCallback(async () => {
    try {
      const res = await getComplaintByIdApi(id);
      setComplaint(res.data?.data?.complaint);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load complaint.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchComplaint();
  }, [fetchComplaint]);

  useEffect(() => {
    if (user?.role === 'admin') {
      getOfficersApi()
        .then((res) => setOfficers(res.data?.data?.officers || []))
        .catch(() => {});
    }
  }, [user?.role]);

  const handleReassign = async () => {
    if (!selectedOfficerId) return;
    setWorking(true);
    try {
      const res = await assignComplaintApi(id, selectedOfficerId);
      setComplaint(res.data?.data?.complaint);
      toast.success('Complaint reassigned.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not reassign complaint.');
    } finally {
      setWorking(false);
    }
  };

  const handleStartWork = async () => {
    setWorking(true);
    try {
      const res = await updateComplaintStatusApi(id, {
        status: 'IN_PROGRESS',
        note: 'Field inspection and repair started.',
      });
      setComplaint(res.data?.data?.complaint);
      toast.success('Marked as In Progress');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update status.');
    } finally {
      setWorking(false);
    }
  };

  const handleResolve = async (e) => {
    e.preventDefault();
    if (afterFiles.length === 0) {
      toast.error('Please upload at least 1 after photo.');
      return;
    }
    if (!resolutionNote.trim()) {
      toast.error('Please enter a resolution note.');
      return;
    }

    const payload = new FormData();
    payload.append('note', resolutionNote.trim());
    afterFiles.forEach((f) => payload.append('images', f));

    setWorking(true);
    try {
      const res = await resolveComplaintApi(id, payload);
      setComplaint(res.data?.data?.complaint);
      setResolutionNote('');
      setAfterFiles([]);
      toast.success('Complaint marked as Resolved!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resolve complaint.');
    } finally {
      setWorking(false);
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectionReason.trim()) {
      toast.error('Please enter a rejection reason.');
      return;
    }
    setWorking(true);
    try {
      const res = await updateComplaintStatusApi(id, {
        status: 'REJECTED',
        note: rejectionReason.trim(),
      });
      setComplaint(res.data?.data?.complaint);
      setShowReject(false);
      toast.success('Complaint rejected.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reject complaint.');
    } finally {
      setWorking(false);
    }
  };

  if (loading) return <Loader label="Loading complaint..." />;
  if (!complaint) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-center">
        <p className="text-ink-2">Complaint not found or outside your ward.</p>
        <Link to="/officer" className="text-accent-ink underline text-sm mt-2 inline-block">
          Back to Queue
        </Link>
      </div>
    );
  }

  const [lng, lat] = complaint.location?.coordinates || [77.5946, 12.9716];
  const canStartWork = ['ASSIGNED', 'REOPENED'].includes(complaint.status);
  const canResolve = complaint.status === 'IN_PROGRESS';
  const canReject = ['SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'REOPENED'].includes(complaint.status);

  return (
    <DashboardShell
      tag={complaint.ticketId}
      title={complaint.title}
      subtitle={`Reported by ${complaint.createdBy?.name} · ${complaint.category?.replace('_', ' ')}`}
      actions={
        <Link to="/officer" className="px-3.5 py-2 text-xs font-medium mi-btn-secondary">
          ← Back to Ward Queue
        </Link>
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

        <p className="text-sm text-ink-2 leading-relaxed">{complaint.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[var(--rule)] text-sm">
          <div>
            <span className="font-mono-label text-[10px] text-ink-3 block">Citizen</span>
            <span className="font-medium text-ink">{complaint.createdBy?.name}</span>
          </div>
          <div>
            <span className="font-mono-label text-[10px] text-ink-3 block">Category</span>
            <span className="font-medium text-ink">{complaint.category?.replace('_', ' ')}</span>
          </div>
          <div>
            <span className="font-mono-label text-[10px] text-ink-3 block">Priority Score</span>
            <span className="font-mono font-medium text-ink">{complaint.priorityScore?.toFixed(1)}</span>
          </div>
          <div>
            <span className="font-mono-label text-[10px] text-ink-3 block">Upvotes</span>
            <span className="font-mono font-medium text-ink">{complaint.upvoteCount}</span>
          </div>
        </div>

        {complaint.images?.length > 0 && (
          <div className="pt-4 border-t border-[var(--rule)]">
            <h2 className="font-mono-label text-ink-2 mb-2">Before Photos</h2>
            <div className="flex flex-wrap gap-3">
              {complaint.images.map((img) => (
                <a key={img.publicId} href={img.url} target="_blank" rel="noreferrer">
                  <img
                    src={img.url}
                    alt="Before fix"
                    className="h-24 w-24 object-cover border border-[var(--rule)]"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        {complaint.resolutionImages?.length > 0 && (
          <div className="pt-4 border-t border-[var(--rule)]">
            <h2 className="font-mono-label text-accent-ink mb-2">After Photos (Proof of Fix)</h2>
            <div className="flex flex-wrap gap-3">
              {complaint.resolutionImages.map((img) => (
                <a key={img.publicId} href={img.url} target="_blank" rel="noreferrer">
                  <img
                    src={img.url}
                    alt="After fix"
                    className="h-24 w-24 object-cover border border-accent"
                  />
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

        <MapPicker lat={lat} lng={lng} readOnly height="200px" />
      </div>

      {user?.role === 'admin' && (
        <div className="mi-surface p-6 space-y-3">
          <h2 className="font-display text-lg font-semibold text-ink">Admin Reassignment</h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <select
              value={selectedOfficerId}
              onChange={(e) => setSelectedOfficerId(e.target.value)}
              className="flex-1 px-3.5 py-2 text-sm mi-input"
            >
              <option value="">Select Ward Officer...</option>
              {officers.map((off) => (
                <option key={off._id} value={off._id}>
                  {off.name} ({off.ward?.name || 'No Ward'})
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={working || !selectedOfficerId}
              onClick={handleReassign}
              className="px-4 py-2 text-xs font-medium mi-btn-primary disabled:opacity-50"
            >
              Assign Officer
            </button>
          </div>
        </div>
      )}

      {(canStartWork || canResolve || canReject) && (
        <div className="mi-surface p-6 space-y-5">
          <h2 className="font-display text-lg font-semibold text-ink">Officer Actions</h2>

          <div className="flex flex-wrap gap-3">
            {canStartWork && (
              <button
                type="button"
                disabled={working}
                onClick={handleStartWork}
                className="px-4 py-2 text-xs font-medium mi-btn-primary disabled:opacity-50"
              >
                Start Work (In Progress)
              </button>
            )}
            {canReject && (
              <button
                type="button"
                onClick={() => setShowReject((prev) => !prev)}
                className="px-4 py-2 text-xs font-medium border border-red-600/50 text-red-700 dark:text-red-400 hover:bg-red-600/10"
              >
                Reject Complaint
              </button>
            )}
          </div>

          {showReject && canReject && (
            <form
              onSubmit={handleReject}
              className="p-4 border border-red-600/40 bg-red-600/10 space-y-3"
            >
              <label className="block font-mono-label text-red-700 dark:text-red-400">
                Rejection Reason (e.g. Duplicate, Not a civic issue, Outside BBMP limits)
              </label>
              <input
                type="text"
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter reason..."
                className="w-full px-3.5 py-2 text-sm mi-input"
              />
              <button
                type="submit"
                disabled={working}
                className="px-4 py-2 text-xs font-medium bg-red-600 text-white hover:bg-red-700 disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </form>
          )}

          {canResolve && (
            <form onSubmit={handleResolve} className="pt-4 border-t border-[var(--rule)] space-y-4">
              <h3 className="font-mono-label text-accent-ink">
                Resolve Complaint (After Photo Required)
              </h3>
              <ImageUploader
                files={afterFiles}
                onChange={setAfterFiles}
                label="After Photos (min 1 required)"
              />
              <div>
                <label className="block font-mono-label text-ink-2 mb-1.5">Resolution Note</label>
                <textarea
                  rows={3}
                  required
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Describe the repair completed..."
                  className="w-full px-3.5 py-2 text-sm mi-input"
                />
              </div>
              <button
                type="submit"
                disabled={working}
                className="px-5 py-2.5 text-xs font-medium mi-btn-primary disabled:opacity-50"
              >
                {working ? 'Submitting...' : 'Mark as Resolved'}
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
