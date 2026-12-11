import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Clock, Camera, FileCheck2 } from 'lucide-react';
import { getPublicStatsApi } from '../../api/public.api';
import BengaluruSkyline from '../../components/BengaluruSkyline';
import StatCard from '../../components/StatCard';
import { BENGALURU_FACTS } from '../../data/bengaluruFacts';

const WHY_ITEMS = [
  {
    index: '01',
    problem: 'Complaints vanish',
    solution: 'Ticket ID, assigned ward officer & public timeline',
    icon: FileCheck2,
  },
  {
    index: '02',
    problem: 'No deadlines',
    solution: 'Category SLA timers + 15-min auto-escalation',
    icon: Clock,
  },
  {
    index: '03',
    problem: '"Resolved" without fixing',
    solution: 'Mandatory after-photo; citizen confirms or reopens',
    icon: Camera,
  },
];

export default function Landing() {
  const [liveStats, setLiveStats] = useState({ totalComplaints: 0, resolvedComplaints: 0, totalWards: 198 });

  useEffect(() => {
    getPublicStatsApi()
      .then((res) => {
        if (res.data?.data) setLiveStats(res.data.data);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flex flex-col bg-paper text-ink">
      {/* Editorial Specimen Hero */}
      <section className="relative border-b border-[var(--rule)] overflow-hidden">
        <div className="absolute inset-0 opacity-20 pointer-events-none">
          <BengaluruSkyline variant="hero" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 space-y-5"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 border border-[var(--rule-strong)] bg-paper-2 font-mono-label text-ink-2">
              <span className="h-2 w-2 rounded-full bg-accent animate-pulse" />
              BENGALURU CIVIC ACCOUNTABILITY · {liveStats.totalWards} WARDS
            </div>

            <h1 className="font-display text-4xl sm:text-6xl font-semibold tracking-tight leading-[1.04] text-ink">
              Report it. Track it.{' '}
              <span className="italic text-accent-ink">Get it fixed.</span>
            </h1>

            <p className="text-base sm:text-lg font-medium text-ink-2">
              ನಮ್ಮ ಬೆಂಗಳೂರು, ನಮ್ಮ ಜವಾಬ್ದಾರಿ
              <span className="ml-2 font-mono-label text-ink-3">
                (Our Bengaluru, our responsibility)
              </span>
            </p>

            <p className="max-w-2xl text-base text-ink-2 leading-relaxed">
              Every pothole, garbage pile and dark streetlight gets a human-readable ticket ID, an
              assigned ward officer, an SLA deadline, and photo-verified proof of fix.
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/login"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium mi-btn-primary"
              >
                Report an issue
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/scorecard"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium mi-btn-secondary bg-paper/80"
              >
                See ward scorecard
              </Link>
            </div>
          </motion.div>

          {/* Right-hand Specimen Telemetry Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-4 mi-surface p-6 bg-paper/95 backdrop-blur-md space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--rule)] pb-3">
              <span className="font-mono-label text-accent-ink">LIVE PLATFORM INDEX</span>
              <span className="font-mono-label text-ink-3">080 · BLR</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-center">
              <div>
                <p className="font-display text-2xl font-bold text-ink tabular-nums">
                  {liveStats.totalComplaints}
                </p>
                <p className="font-mono-label text-[10px] text-ink-3 mt-1">Reported</p>
              </div>
              <div className="border-x border-[var(--rule)]">
                <p className="font-display text-2xl font-bold text-accent-ink tabular-nums">
                  {liveStats.resolvedComplaints}
                </p>
                <p className="font-mono-label text-[10px] text-ink-3 mt-1">Resolved</p>
              </div>
              <div>
                <p className="font-display text-2xl font-bold text-ink tabular-nums">
                  {liveStats.totalWards}
                </p>
                <p className="font-mono-label text-[10px] text-ink-3 mt-1">Wards</p>
              </div>
            </div>
            <p className="text-xs text-ink-2 pt-2 border-t border-[var(--rule)]">
              Auto-assigned by GeoJSON ward centroid · 50m duplicate detection · 15-min SLA escalation.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Bengaluru in Numbers */}
      <section className="border-b border-[var(--rule)] bg-paper-2/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
          <div className="flex items-baseline justify-between mb-5">
            <h2 className="font-mono-label text-ink-2">Bengaluru in Numbers</h2>
            <span className="font-mono-label text-ink-3">2026 Civic Baseline</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {BENGALURU_FACTS.map((fact) => (
              <StatCard key={fact.label} {...fact} />
            ))}
          </div>
        </div>
      </section>

      {/* Why NammaFix? */}
      <section className="bg-specimen-grid">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="mb-8">
            <p className="font-mono-label text-accent-ink">SPECIFICATION</p>
            <h2 className="font-display text-3xl font-semibold text-ink mt-1">Why NammaFix?</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {WHY_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.problem}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.35, delay: idx * 0.08 }}
                  className="mi-surface p-6 space-y-4 hover:border-[var(--ink)] transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-label text-ink-3">ISSUE {item.index}</span>
                    <div className="p-2 border border-[var(--rule)] bg-paper-2 text-accent-ink">
                      <Icon className="w-4 h-4" />
                    </div>
                  </div>
                  <div>
                    <p className="font-mono-label text-red-700 dark:text-red-400">{item.problem}</p>
                    <p className="mt-2 font-display text-lg font-medium text-ink leading-snug">
                      → {item.solution}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[var(--rule)] bg-paper-2 py-6 px-4 text-center font-mono-label text-ink-3">
        Built for Bengaluru by Team NammaFix · CIA3 project · Not an official GBA service
      </footer>
    </div>
  );
}
