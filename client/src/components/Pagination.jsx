export default function Pagination({ page, pages, onPageChange }) {
  if (!pages || pages <= 1) return null;

  return (
    <div className="flex items-center justify-center gap-3 mt-6">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className="px-3.5 py-1.5 text-xs font-medium mi-btn-secondary disabled:opacity-40"
      >
        Previous
      </button>
      <span className="font-mono-label text-ink-2">
        Page {page} / {pages}
      </span>
      <button
        type="button"
        disabled={page >= pages}
        onClick={() => onPageChange(page + 1)}
        className="px-3.5 py-1.5 text-xs font-medium mi-btn-secondary disabled:opacity-40"
      >
        Next
      </button>
    </div>
  );
}
