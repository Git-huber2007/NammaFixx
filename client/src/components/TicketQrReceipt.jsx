import { QRCodeSVG } from 'qrcode.react';

/**
 * Scannable QR card linking to the public /track/:ticketId page (great on printed receipts).
 */
export default function TicketQrReceipt({ ticketId }) {
  if (!ticketId) return null;
  const trackUrl = `${window.location.origin}/track/${ticketId}`;

  return (
    <div className="inline-flex items-center gap-3 p-3 border border-[var(--rule)] bg-paper-2">
      <div className="p-1.5 bg-white border border-[var(--rule)]">
        <QRCodeSVG value={trackUrl} size={72} level="M" />
      </div>
      <div className="space-y-0.5">
        <span className="font-mono-label text-[10px] text-ink-3 block">SCAN TO TRACK LIVE</span>
        <span className="font-mono text-xs font-semibold text-ink block">{ticketId}</span>
        <span className="text-[11px] text-ink-2 block">nammafixx.vercel.app/track</span>
      </div>
    </div>
  );
}
