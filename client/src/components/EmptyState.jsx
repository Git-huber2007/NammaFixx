export default function EmptyState({ title = 'Nothing here yet', description, action }) {
  return (
    <div className="mi-surface-2 border-dashed p-10 text-center">
      <h3 className="font-display text-lg font-semibold text-ink">{title}</h3>
      {description && <p className="mt-1.5 text-sm text-ink-2">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
