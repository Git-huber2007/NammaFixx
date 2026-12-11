import { useState } from 'react';

/**
 * Interactive drag/range slider comparing "Before" and "After" proof-of-fix photos.
 */
export default function BeforeAfterSlider({ beforeUrl, afterUrl }) {
  const [pos, setPos] = useState(50);

  if (!beforeUrl || !afterUrl) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between font-mono-label text-[10px] text-ink-3">
        <span>BEFORE (REPORTED)</span>
        <span>DRAG TO COMPARE ({pos}%)</span>
        <span className="text-accent-ink">AFTER (RESOLVED)</span>
      </div>
      <div className="relative w-full max-w-xl h-64 overflow-hidden border border-[var(--rule-strong)] select-none bg-paper-2">
        <img
          src={afterUrl}
          alt="After fix"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <img
            src={beforeUrl}
            alt="Before fix"
            className="w-full h-full object-cover"
          />
        </div>
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-accent pointer-events-none"
          style={{ left: `${pos}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-7 w-7 rounded-full bg-accent text-white flex items-center justify-center text-xs font-bold shadow">
            ⇄
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Compare before and after photos"
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
        />
      </div>
    </div>
  );
}
