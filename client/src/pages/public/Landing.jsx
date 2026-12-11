import { Link } from 'react-router-dom';
import BengaluruSkyline from '../../components/BengaluruSkyline';
import StatCard from '../../components/StatCard';
import WardSearch from '../../components/WardSearch';
import { BENGALURU_FACTS } from '../../data/bengaluruFacts';

const WHY_ITEMS = [
  {
    problem: 'Complaints vanish',
    solution: 'Ticket ID, assigned ward officer, public timeline',
    icon: (
      <svg
        className="w-6 h-6 text-teal-700"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    ),
  },
  {
    problem: 'No deadlines',
    solution: 'SLA timers + auto-escalation',
    icon: (
      <svg
        className="w-6 h-6 text-amber-600"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z"
        />
      </svg>
    ),
  },
  {
    problem: '"Resolved" without fixing',
    solution: 'Mandatory after-photo, citizen confirms or reopens',
    icon: (
      <svg
        className="w-6 h-6 text-emerald-700"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
        />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
];

export default function Landing() {
  return (
    <div className="flex flex-col">
      {/* Hero with layered Bengaluru Skyline */}
      <section className="relative min-h-[460px] sm:min-h-[560px] flex flex-col justify-end">
        <BengaluruSkyline variant="hero" />

        <div className="relative z-20 max-w-6xl w-full mx-auto px-4 pt-12 pb-8 sm:pt-16">
          <div className="max-w-2xl space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
              Report it. Track it. Get it fixed.
            </h1>
            <p className="font-kannada text-lg sm:text-xl font-medium text-amber-200">
              ನಮ್ಮ ಬೆಂಗಳೂರು, ನಮ್ಮ ಜವಾಬ್ದಾರಿ
              <span className="block sm:inline sm:ml-2 text-sm text-teal-100 font-normal">
                (Our Bengaluru, our responsibility)
              </span>
            </p>
            <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
              Every pothole, garbage pile and dark streetlight gets an owner, a deadline and proof
              it was fixed.
            </p>
            <div className="pt-2">
              <WardSearch />
            </div>

            <div className="pt-1 flex flex-wrap gap-3">
              <Link
                to="/login"
                className="px-6 py-3 rounded-lg bg-amber-500 text-slate-950 font-semibold hover:bg-amber-400 transition shadow"
              >
                Report an issue
              </Link>
              <Link
                to="/scorecard"
                className="px-6 py-3 rounded-lg bg-white/15 backdrop-blur-sm border border-white/40 text-white font-medium hover:bg-white/25 transition"
              >
                See ward scorecard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Numbers sit below the hero, not on top of it: as overlays they covered the
          bottom 29% of the illustration. slate-900 meets the skyline's road edge. */}
      <section className="bg-slate-900">
        <div className="max-w-6xl w-full mx-auto px-4 py-8">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-100 mb-3">
            Bengaluru in Numbers
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {BENGALURU_FACTS.map((fact) => (
              <StatCard key={fact.label} {...fact} />
            ))}
          </div>
        </div>
      </section>

      {/* Resolves the numbers band into the light content below. Starts at
          slate-900 so there is no seam; the old amber referenced a hero edge
          that the numbers band now sits between. */}
      <div aria-hidden="true" className="h-20 bg-gradient-to-b from-slate-900 to-white" />

      {/* "Why NammaFix?" Section */}
      <section className="w-full bg-teal-50/40 bg-map-grid bg-[length:24px_24px]">
        <div className="max-w-6xl w-full mx-auto px-4 py-14">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">Why NammaFix?</h2>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {WHY_ITEMS.map((item) => (
              <div key={item.problem} className="bg-white rounded-xl p-6 shadow-sm space-y-3">
                <div className="inline-flex p-2.5 rounded-lg bg-slate-50 border border-slate-200">
                  {item.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold text-red-700">{item.problem}</p>
                  <p className="mt-1 text-base font-medium text-slate-900">→ {item.solution}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-6 text-center text-xs text-slate-500 px-4">
        Built for Bengaluru by Team NammaFix · CIA3 project · Not an official GBA service
      </footer>
    </div>
  );
}
