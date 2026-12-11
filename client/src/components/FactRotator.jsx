import { useEffect, useState } from 'react';
import { BENGALURU_FACTS } from '../data/bengaluruFacts';

export default function FactRotator({ title = 'Did you know?' }) {
  const facts = BENGALURU_FACTS.slice(0, 4);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || facts.length === 0) return undefined;
    let fadeTimer;
    const interval = setInterval(() => {
      setVisible(false);
      fadeTimer = setTimeout(() => {
        setIndex((prev) => (prev + 1) % facts.length);
        setVisible(true);
      }, 220);
    }, 6000);
    return () => {
      clearInterval(interval);
      if (fadeTimer) clearTimeout(fadeTimer);
    };
  }, [reducedMotion, facts.length]);

  const current = facts[index];
  if (!current) return null;

  return (
    <div
      className="relative z-20 max-w-md border border-[var(--rule-strong)] bg-[color-mix(in_srgb,var(--paper)_88%,transparent)] p-5 backdrop-blur-md"
      aria-live="polite"
    >
      <p className="font-mono-label text-accent-ink">{title}</p>
      <div
        className={`mt-2 min-h-[72px] ${
          reducedMotion ? '' : 'transition-opacity duration-300'
        } ${visible ? 'opacity-100' : 'opacity-0'}`}
      >
        <p className="text-sm sm:text-base font-medium leading-relaxed text-ink">
          <span className="font-display font-bold text-accent-ink">
            {current.value.toLocaleString('en-IN')}
            {current.suffix}
          </span>{' '}
          {current.label}
        </p>
        <p className="mt-2 font-mono-label text-[10px] text-ink-3">
          {current.source} &middot; {current.asOf}
        </p>
      </div>
      <div className="mt-3 flex items-center gap-2" role="tablist" aria-label="Bengaluru facts">
        {facts.map((fact, idx) => (
          <button
            key={fact.label}
            type="button"
            role="tab"
            aria-selected={idx === index}
            aria-label={`Show fact ${idx + 1}`}
            onClick={() => {
              setIndex(idx);
              setVisible(true);
            }}
            className={`h-1.5 transition-all ${
              idx === index ? 'w-6 bg-accent' : 'w-2 bg-ink-3/40 hover:bg-ink-2'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
