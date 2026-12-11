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
      className="relative z-20 max-w-md rounded-2xl border border-white/20 bg-white/10 p-5 text-white backdrop-blur-md shadow-lg"
      aria-live="polite"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">
        {title}
      </p>

      <div
        className={`mt-2 min-h-[72px] ${
          reducedMotion ? '' : 'transition-opacity duration-300'
        } ${visible ? 'opacity-100' : 'opacity-0'}`}
      >
        <p className="text-sm sm:text-base font-medium leading-relaxed text-white">
          <span className="font-bold text-amber-200">
            {current.value.toLocaleString('en-IN')}
            {current.suffix}
          </span>{' '}
          {current.label}
        </p>
        <p className="mt-2 text-xs text-teal-100/80">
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
            aria-label={`Show fact ${idx + 1} of ${facts.length}`}
            onClick={() => {
              setIndex(idx);
              setVisible(true);
            }}
            className={`h-2 rounded-full transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
              idx === index ? 'w-6 bg-amber-300' : 'w-2 bg-white/40 hover:bg-white/70'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
