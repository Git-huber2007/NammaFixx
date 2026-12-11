import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  getComplaintByIdApi,
  resolveComplaintApi,
  updateComplaintStatusApi,
} from '../../api/complaints.api';
import Loader from '../../components/Loader';
import StatusBadge from '../../components/StatusBadge';
import MapPicker from '../../components/MapPicker';
import ImageUploader from '../../components/ImageUploader';
import Timeline from '../../components/Timeline';
import CommentsSection from '../../components/CommentsSection';

export default function OfficerComplaintDetail() {
  const { id } = useParams();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  // Resolve form
  const [resolutionNote, setResolutionNote] = useState('');
  const [afterFiles, setAfterFiles] = useState([]);

  // Reject form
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
        <p className="text-slate-600">Complaint not found or outside your ward.</p>
        <Link to="/officer" className="text-teal-700 underline text-sm mt-2 inline-block">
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
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <Link to="/officer" className="text-sm text-teal-700 hover:underline">
        ← Back to Ward Queue
      </Link>

      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <span className="text-xs font-mono text-slate-500">{complaint.ticketId}</span>
            <h1 className="text-2xl font-bold text-slate-900 mt-0.5">{complaint.title}</h1>
          </div>
          <StatusBadge status={complaint.status} />
        </div>

        <p className="text-sm text-slate-700">{complaint.description}</p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-sm">
          <div>
            <span className="text-xs text-slate-400 block">Citizen</span>
            <span className="font-medium">{complaint.createdBy?.name}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Category</span>
            <span className="font-medium">{complaint.category?.replace('_', ' ')}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Priority Score</span>
            <span className="font-medium">{complaint.priorityScore?.toFixed(1)}</span>
          </div>
          <div>
            <span className="text-xs text-slate-400 block">Upvotes</span>
            <span className="font-medium">{complaint.upvoteCount}</span>
          </div>
        </div>

        {complaint.images?.length > 0 && (
          <div className="pt-3 border-t border-slate-100">
            <h2 className="text-sm font-semibold text-slate-800 mb-2">Before Photos</h2>
            <div className="flex flex-wrap gap-3">
              {complaint.images.map((img) => (
                <a key={img.publicId} href={img.url} target="_blank" rel="noreferrer">
                  <img
                    src={img.url}
                    alt="Before fix"
                    className="h-24 w-24 object-cover rounded-lg border border-slate-200"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        {complaint.resolutionImages?.length > 0 && (
          <div className="pt-3 border-t border-slate-100">
            <h2 className="text-sm font-semibold text-teal-800 mb-2">After Photos (Proof of Fix)</h2>
            <div className="flex flex-wrap gap-3">
              {complaint.resolutionImages.map((img) => (
                <a key={img.publicId} href={img.url} target="_blank" rel="noreferrer">
                  <img
                    src={img.url}
                    alt="After fix"
                    className="h-24 w-24 object-cover rounded-lg border border-teal-200"
                  />
                </a>
              ))}
            </div>
          </div>
        )}

        <MapPicker lat={lat} lng={lng} readOnly height="200px" />
      </div>

      {/* Officer Action Panel */}
      {(canStartWork || canResolve || canReject) && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-lg font-semibold text-slate-900">Officer Actions</h2>

          <div className="flex flex-wrap gap-3">
            {canStartWork && (
              <button
                type="button"
                disabled={working}
                onClick={handleStartWork}
                className="px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium hover:bg-amber-700 disabled:opacity-50"
              >
                Start Work (In Progress)
              </button>
            )}
            {canReject && (
              <button
                type="button"
                onClick={() => setShowReject((prev) => !prev)}
                className="px-4 py-2 rounded-lg border border-red-300 text-red-700 text-sm font-medium hover:bg-red-50"
              >
                Reject Complaint
              </button>
            )}
          </div>

          {showReject && canReject && (
            <form onSubmit={handleReject} className="p-4 rounded-lg bg-red-50 border border-red-200 space-y-3">
              <label className="block text-sm font-medium text-red-900">
                Rejection Reason (e.g. Duplicate, Not a civic issue, Outside BBMP limits)
              </label>
              <input
                type="text"
                required
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                placeholder="Enter reason..."
                className="w-full rounded-lg border border-red-300 px-3 py-2 text-sm bg-white"
              />
              <button
                type="submit"
                disabled={working}
                className="px-4 py-2 rounded-lg bg-red-600 text-white text-sm font-medium hover:bg-red-700 disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </form>
          )}

          {canResolve && (
            <form onSubmit={handleResolve} className="pt-4 border-t border-slate-100 space-y-4">
              <h3 className="text-sm font-semibold text-slate-800">
                Resolve Complaint (After Photo Required)
              </h3>
              <ImageUploader
                files={afterFiles}
                onChange={setAfterFiles}
                label="After Photos (min 1 required)"
              />
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Resolution Note
                </label>
                <textarea
                  rows={3}
                  required
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Describe the repair completed..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                disabled={working}
                className="px-5 py-2.5 rounded-lg bg-teal-600 text-white text-sm font-medium hover:bg-teal-700 disabled:opacity-50"
              >
                {working ? 'Submitting...' : 'Mark as Resolved'}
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
