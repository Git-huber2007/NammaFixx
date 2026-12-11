import BengaluruSkyline from './BengaluruSkyline';

/**
 * Shared shell for Citizen, Officer, and Admin dashboards:
 * subtle teal header gradient band + 60px skyline strip at bottom.
 */
export default function DashboardShell({ title, subtitle, actions, children }) {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col bg-slate-50">
      <div className="border-b border-slate-200/80 bg-gradient-to-r from-teal-700/10 via-teal-600/5 to-transparent">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
            {subtitle && <p className="text-sm text-slate-600 mt-1">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
        </div>
      </div>

      <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-6 space-y-6">{children}</div>

      <BengaluruSkyline
        variant="strip"
        stripHeightClass="h-[60px]"
        stripOpacityClass="opacity-15"
      />
    </div>
  );
}
