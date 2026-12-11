import { Link } from 'react-router-dom';
import BengaluruSkyline from '../../components/BengaluruSkyline';

export default function Unauthorized() {
  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex flex-col justify-between bg-paper bg-specimen-grid">
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full text-center mi-surface p-8">
          <p className="font-mono-label text-accent-ink">ERROR 403</p>
          <h1 className="font-display mt-2 text-2xl font-semibold text-ink">
            You don&apos;t have permission to enter this ward
          </h1>
          <p className="mt-2 text-sm text-ink-2">
            Please sign in with an authorized account to view this page.
          </p>
          <Link to="/" className="mt-6 inline-block px-5 py-2.5 text-sm font-medium mi-btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
      <BengaluruSkyline variant="strip" stripHeightClass="h-24" stripOpacityClass="opacity-20" />
    </div>
  );
}
