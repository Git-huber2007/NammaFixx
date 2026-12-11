import { Link } from 'react-router-dom';
import BengaluruSkyline from '../../components/BengaluruSkyline';

export default function Unauthorized() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col justify-between bg-slate-50">
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full text-center rounded-2xl bg-white p-8 shadow-sm border border-slate-200">
          <p className="text-xs font-bold uppercase tracking-widest text-red-600">403</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900">
            You don&apos;t have permission to enter this ward
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Please sign in with an authorized account to view this page.
          </p>
          <Link
            to="/"
            className="mt-6 inline-block rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            Back to Home
          </Link>
        </div>
      </div>
      <BengaluruSkyline variant="strip" stripHeightClass="h-24" stripOpacityClass="opacity-20" />
    </div>
  );
}
