import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';
import { getRoleHomePath } from '../../utils/rolePath';
import ErrorBoundary from '../../components/ErrorBoundary';
import BengaluruSkyline from '../../components/BengaluruSkyline';
import FactRotator from '../../components/FactRotator';

export default function Register() {
  const { user, loading: authLoading, register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authLoading && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!form.email.trim()) {
      setError('Email is required.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      await register(form);
      toast.success('Account created! Welcome to NammaFix.');
      navigate('/citizen', { replace: true });
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed.';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-[55%_45%]">
      <section
        aria-label="NammaFix Bengaluru visual panel"
        className="relative overflow-hidden h-40 lg:h-auto flex flex-col justify-between px-5 py-4 lg:p-12 bg-teal-950"
      >
        <ErrorBoundary fallback={null}>
          <BengaluruSkyline variant="night" />
        </ErrorBoundary>

        <div className="relative z-20 flex flex-col gap-2">
          <Link to="/" className="inline-flex items-center gap-2.5 w-fit">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 text-teal-950 font-extrabold text-sm shadow">
              NF
            </span>
            <span className="text-xl font-bold text-white">NammaFix</span>
          </Link>
          <p className="text-sm lg:text-lg font-medium text-teal-50">
            Report it. Track it. Get it fixed.
          </p>
          <p className="hidden sm:block font-kannada text-sm lg:text-base font-medium text-amber-200">
            ನಮ್ಮ ಬೆಂಗಳೂರು, ನಮ್ಮ ಜವಾಬ್ದಾರಿ
          </p>
        </div>

        <div className="hidden lg:block relative z-20 mb-12">
          <ErrorBoundary fallback={null}>
            <FactRotator title="Why your report matters" />
          </ErrorBoundary>
        </div>
      </section>

      <main className="relative z-10 flex flex-col items-center justify-center bg-slate-50 px-4 py-8 sm:px-8">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-lg border border-slate-200/80">
          <h1 className="text-2xl font-bold text-slate-900">Join NammaFix</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create a citizen account to report civic issues in your ward.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-slate-800">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Asha Rao"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-slate-800">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-slate-800">
                Phone (optional)
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-slate-800">
                Password (min 6 characters)
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="mt-1.5 w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 rounded-lg bg-teal-700 text-white font-semibold text-sm hover:bg-teal-800 disabled:opacity-60 transition"
            >
              {submitting ? 'Creating account...' : 'Create citizen account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-600">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-teal-700 hover:underline">
              Sign in
            </Link>
          </p>
        </div>

        <footer className="mt-6 text-center text-xs text-slate-500">
          Built for Bengaluru &middot; CIA3 project &middot; Not an official GBA service
        </footer>
      </main>
    </div>
  );
}
