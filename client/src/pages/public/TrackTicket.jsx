import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import toast from 'react-hot-toast';
import { trackPublicTicketApi } from '../../api/public.api';
import { useLanguage } from '../../context/LanguageContext';
import DashboardShell from '../../components/DashboardShell';
import StatusBadge from '../../components/StatusBadge';
import SlaTimer from '../../components/SlaTimer';
import Timeline from '../../components/Timeline';
import Loader from '../../components/Loader';
import BeforeAfterSlider from '../../components/BeforeAfterSlider';
import ShareTicketActions from '../../components/ShareTicketActions';
import TicketQrReceipt from '../../components/TicketQrReceipt';
import SlaRulesPanel from '../../components/SlaRulesPanel';

export default function TrackTicket() {
  const { t } = useLanguage();
  const { ticketId: paramId } = useParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(paramId || '');
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!paramId) {
      setComplaint(null);
      setErrorMsg('');
      return;
    }

    setQuery(paramId);
    setLoading(true);
    setErrorMsg('');
    trackPublicTicketApi(paramId)
      .then((res) => setComplaint(res.data?.data?.complaint || null))
      .catch((err) => {
        setComplaint(null);
        const msg = err.response?.data?.message || `Ticket ${paramId} not found.`;
        setErrorMsg(msg);
      })
      .finally(() => setLoading(false));
  }, [paramId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleaned = query.trim().toUpperCase();
    if (!cleaned) {
      toast.error('Enter a Ticket ID (e.g. NF-2026-000001).');
      return;
    }
    navigate(`/track/${cleaned}`);
  };

  return (
    <DashboardShell
      tag={t('track_tag')}
      title={t('track_title')}
      subtitle={t('track_subtitle')}
    >
      <form onSubmit={handleSubmit} className="mi-surface p-4 flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('track_placeholder')}
          className="flex-1 px-3.5 py-2.5 text-sm font-mono uppercase mi-input"
        />
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium mi-btn-primary"
        >
          <Search className="w-4 h-4" /> {t('track_button')}
        </button>
      </form>

      {loading && <Loader label="Looking up ticket..." />}

      {!loading && errorMsg && (
        <div className="mi-surface p-6 text-sm text-accent-ink font-medium">{errorMsg}</div>
      )}

      {!loading && complaint && (
        <div className="space-y-6">
          <div className="mi-surface p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="font-mono-label text-accent-ink">{complaint.ticketId}</span>
                <h2 className="font-display text-2xl font-semibold text-ink mt-1">
                  {complaint.title}
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={complaint.status} />
                <SlaTimer
                  slaDeadline={complaint.slaDeadline}
                  status={complaint.status}
                  escalationLevel={complaint.escalationLevel}
                  isEscalated={complaint.isEscalated}
                />
              </div>
            </div>

            <p className="text-sm text-ink-2 leading-relaxed">{complaint.description}</p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[var(--rule)] text-sm">
              <div>
                <span className="font-mono-label text-[10px] text-ink-3 block">Category</span>
                <span className="font-medium text-ink">
                  {complaint.category?.replace('_', ' ')}
                </span>
              </div>
              <div>
                <span className="font-mono-label text-[10px] text-ink-3 block">Ward</span>
                <span className="font-medium text-ink">
                  #{complaint.ward?.number} {complaint.ward?.name}
                </span>
              </div>
              <div>
                <span className="font-mono-label text-[10px] text-ink-3 block">Officer</span>
                <span className="font-medium text-ink">
                  {complaint.assignedTo?.name || 'Pending Assignment'}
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

            {complaint.resolutionNote && (
              <div className="pt-4 border-t border-[var(--rule)] text-sm text-ink-2">
                <span className="font-mono-label text-accent-ink block mb-1">Resolution Note</span>
                {complaint.resolutionNote}
              </div>
            )}
          </div>

          <div className="mi-surface p-6">
            <h2 className="font-mono-label text-ink-2 mb-4">Audit Timeline</h2>
            <Timeline history={complaint.history} />
          </div>

          <SlaRulesPanel />
        </div>
      )}
    </DashboardShell>
  );
}
