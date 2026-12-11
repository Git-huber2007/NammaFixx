import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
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
    if (form.name.trim().length < 2) return setError('Name must be at least 2 characters.');
    if (!form.email.trim()) return setError('Email is required.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');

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
    <div className="min-h-[calc(100vh-3.5rem)] grid lg:grid-cols-[55%_45%] bg-paper">
      <section
        aria-label="NammaFix Bengaluru visual panel"
        className="relative overflow-hidden h-40 lg:h-auto flex flex-col justify-between px-5 py-4 lg:p-12 border-b lg:border-b-0 lg:border-r border-[var(--rule)]"
      >
        <ErrorBoundary fallback={null}>
          <BengaluruSkyline variant="night" />
        </ErrorBoundary>

        <div className="relative z-20 flex flex-col gap-1.5">
          <span className="font-mono-label text-amber-300">CITIZEN REGISTRATION</span>
          <p className="font-display text-lg lg:text-2xl font-semibold text-white">
            Report it. Track it. Get it fixed.
          </p>
          <p className="hidden sm:block text-sm text-amber-200">
            ನಮ್ಮ ಬೆಂಗಳೂರು, ನಮ್ಮ ಜವಾಬ್ದಾರಿ
          </p>
        </div>

        <div className="hidden lg:block relative z-20 mb-10">
          <ErrorBoundary fallback={null}>
            <FactRotator title="Why your report matters" />
          </ErrorBoundary>
        </div>
      </section>

      <main className="flex flex-col items-center justify-center px-4 py-8 sm:px-8 bg-specimen-grid">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md mi-surface p-6 sm:p-8 shadow-sm"
        >
          <p className="font-mono-label text-accent-ink">NEW ACCOUNT</p>
          <h1 className="font-display text-2xl font-semibold text-ink mt-1">Join NammaFix</h1>
          <p className="mt-1 text-sm text-ink-2">
            Create a citizen account to report civic issues in your ward.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 border border-red-600/40 bg-red-600/10 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:text-red-400"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label htmlFor="name" className="block font-mono-label text-ink-2">
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Asha Rao"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm mi-input"
              />
            </div>

            <div>
              <label htmlFor="email" className="block font-mono-label text-ink-2">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="you@example.com"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm mi-input"
              />
            </div>

            <div>
              <label htmlFor="phone" className="block font-mono-label text-ink-2">
                Phone (optional)
              </label>
              <input
                id="phone"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="9876543210"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm mi-input"
              />
            </div>

            <div>
              <label htmlFor="password" className="block font-mono-label text-ink-2">
                Password (min 6 chars)
              </label>
              <input
                id="password"
                name="password"
                type="password"
                value={form.password}
                onChange={handleChange}
                placeholder="••••••••"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm mi-input"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 text-sm font-medium mi-btn-primary disabled:opacity-50"
            >
              {submitting ? 'Creating account...' : 'Create citizen account'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-ink-2">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-accent-ink hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </main>
    </div>
  );
}
