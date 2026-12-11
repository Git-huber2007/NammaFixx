import { motion } from 'motion/react';
import BengaluruSkyline from './BengaluruSkyline';

export default function DashboardShell({ title, subtitle, tag = 'CIVIC WORKSPACE', actions, children }) {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col bg-paper text-ink">
      <div className="border-b border-[var(--rule)] bg-paper-2/60 bg-specimen-grid">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-7xl mx-auto px-4 sm:px-6 py-7 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
        >
          <div>
            <p className="font-mono-label text-accent-ink mb-1.5">{tag}</p>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
              {title}
            </h1>
            {subtitle && <p className="text-sm text-ink-2 mt-1">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-2.5">{actions}</div>}
        </motion.div>
      </div>

      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-7 space-y-6">
        {children}
      </div>

      <BengaluruSkyline
        variant="strip"
        stripHeightClass="h-[56px]"
        stripOpacityClass="opacity-15"
      />
    </div>
  );
}
