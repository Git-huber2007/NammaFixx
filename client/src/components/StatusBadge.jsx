import { useLanguage } from '../context/LanguageContext';

const STATUS_DOTS = {
  SUBMITTED: 'bg-ink-3',
  ASSIGNED: 'bg-sky-600',
  IN_PROGRESS: 'bg-amber-500',
  RESOLVED: 'bg-teal-600',
  CLOSED: 'bg-emerald-600',
  REJECTED: 'bg-red-600',
  REOPENED: 'bg-accent',
};

export default function StatusBadge({ status }) {
  const { t } = useLanguage();
  const dot = STATUS_DOTS[status] || 'bg-ink-3';
  const label = status ? t(`status_${status}`) : '';
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[var(--rule-strong)] bg-paper-2 font-mono-label text-ink">
      <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      {label || status?.replace('_', ' ')}
    </span>
  );
}
