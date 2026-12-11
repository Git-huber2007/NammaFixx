import { useEffect, useRef, useState } from 'react';

/**
 * Glassmorphic stat card that counts up from 0 when scrolled into view
 * via IntersectionObserver (skips animation if prefers-reduced-motion is set).
 */
export default function StatCard({ value, suffix = '', decimals = 0, label, source, asOf }) {
  const [displayValue, setDisplayValue] = useState(0);
  const [hasAnimated, setHasAnimated] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayValue(value);
      setHasAnimated(true);
      return undefined;
    }

    const node = cardRef.current;
    if (!node) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !hasAnimated) {
          setHasAnimated(true);
          const durationMs = 1100;
          const start = performance.now();

          const tick = (now) => {
            const progress = Math.min(1, (now - start) / durationMs);
            // Ease-out cubic
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayValue(value * eased);
            if (progress < 1) {
              requestAnimationFrame(tick);
            } else {
              setDisplayValue(value);
            }
          };

          requestAnimationFrame(tick);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [value, hasAnimated]);

  const formatted =
    decimals > 0
      ? displayValue.toFixed(decimals)
      : Math.round(displayValue).toLocaleString('en-IN');

  return (
    <div
      ref={cardRef}
      className="rounded-xl bg-white/85 backdrop-blur-md border border-white/70 shadow-lg p-4 flex flex-col justify-between"
    >
      <div>
        <p className="text-2xl sm:text-3xl font-bold text-teal-900 tabular-nums">
          {formatted}
          {suffix}
        </p>
        <p className="mt-1.5 text-xs sm:text-sm text-slate-700 leading-snug">{label}</p>
      </div>
      <p className="mt-3 pt-2 border-t border-slate-200/70 text-[11px] font-medium text-slate-500">
        {source} · {asOf}
      </p>
    </div>
  );
}
