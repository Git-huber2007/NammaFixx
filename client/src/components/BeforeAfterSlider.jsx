import { useState } from 'react';

/**
 * Interactive drag/range slider comparing a citizen's "before" photo
 * against an officer's "after" resolution photo.
 */
export default function BeforeAfterSlider({ beforeUrl, afterUrl }) {
  const [position, setPosition] = useState(50);

  if (!beforeUrl || !afterUrl) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between font-mono-label text-[11px] text-ink-2">
        <span>BEFORE (CITIZEN REPORT)</span>
        <span>DRAG SLIDER TO COMPARE</span>
        <span className="text-accent-ink">AFTER (PROOF OF FIX)</span>
      </div>

      <div className="relative w-full max-w-xl h-64 sm:h-72 overflow-hidden border border-[var(--rule)] select-none bg-paper-2">
        <img
          src={afterUrl}
          alt="After resolution"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-y-0 left-0 overflow-hidden"
          style={{ width: `${position}%` }}
        >
          <img
            src={beforeUrl}
            alt="Before resolution"
            className="h-full max-w-none object-cover"
            style={{ width: '100vw', maxWidth: '36rem' }}
          />
        </div>

        {/* Vertical divider line */}
        <div
          className="absolute inset-y-0 w-0.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.4)] pointer-events-none"
          style={{ left: `${position}%` }}
        >
          <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-7 h-7 bg-ink text-paper border border-paper flex items-center justify-center text-xs font-mono">
            ↔
          </div>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={position}
          aria-label="Compare before and after photos"
          onChange={(e) => setPosition(Number(e.target.value))}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
    </div>
  );
}
