export default function Loader({ label = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-ink-3">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      <p className="mt-3 font-mono-label">{label}</p>
    </div>
  );
}
