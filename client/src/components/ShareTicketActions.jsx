import { Copy, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * Reusable Copy-Link and WhatsApp share buttons for any complaint ticket.
 */
export default function ShareTicketActions({ ticketId, title }) {
  if (!ticketId) return null;

  const trackUrl = `${window.location.origin}/track/${ticketId}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trackUrl);
      toast.success('Tracking link copied!');
    } catch {
      toast.error('Could not copy link.');
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(
    `Help fix this Bengaluru civic issue (${ticketId}): ${title || ''}\nTrack & upvote: ${trackUrl}`
  )}`;

  return (
    <div className="flex flex-wrap items-center gap-2 print:hidden">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium mi-btn-secondary"
      >
        <Copy className="w-3.5 h-3.5" /> Copy Track Link
      </button>
      <a
        href={whatsappHref}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium mi-btn-secondary"
      >
        <Share2 className="w-3.5 h-3.5" /> Share on WhatsApp
      </a>
    </div>
  );
}
