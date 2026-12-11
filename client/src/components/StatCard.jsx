import { useEffect, useRef, useState } from 'react';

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
      className="mi-surface p-4 flex flex-col justify-between transition-colors hover:border-[var(--ink)]"
    >
      <div>
        <p className="font-display text-2xl sm:text-3xl font-bold text-ink tabular-nums">
          {formatted}
          <span className="text-accent-ink">{suffix}</span>
        </p>
        <p className="mt-1.5 text-xs text-ink-2 leading-snug">{label}</p>
      </div>
      <p className="mt-3 pt-2 border-t border-[var(--rule)] font-mono-label text-[10px] text-ink-3">
        {source} · {asOf}
      </p>
    </div>
  );
}
