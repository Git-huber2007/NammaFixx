import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { getRoleHomePath } from '../../utils/rolePath';
import ErrorBoundary from '../../components/ErrorBoundary';
import BengaluruSkyline from '../../components/BengaluruSkyline';
import FactRotator from '../../components/FactRotator';

const DEMO_ACCOUNTS = [
  { label: 'Citizen', email: 'asha@nammafix.in', password: 'Password@123' },
  { label: 'Officer', email: 'officer.koramangala@nammafix.in', password: 'Password@123' },
  { label: 'Admin', email: 'admin@nammafix.in', password: 'Password@123' },
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { user, loading: authLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isDemo = import.meta.env.VITE_DEMO === 'true';

  if (!authLoading && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />;
  }

  const validate = () => {
    const errors = { email: '', password: '' };
    if (!email.trim() || !EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errors.password = 'Password is required.';
    }
    setFieldErrors(errors);
    return !errors.email && !errors.password;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      const loggedInUser = await login({ email: email.trim(), password, rememberMe });
      toast.success(`Welcome, ${loggedInUser.name}`);
      const from = location.state?.from?.pathname;
      const target = from && from !== '/login' ? from : getRoleHomePath(loggedInUser.role);
      navigate(target, { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const serverMsg = (err.response?.data?.message || '').toLowerCase();
      if (status === 403 || serverMsg.includes('inactive') || serverMsg.includes('deactivated')) {
        setFormError('Your account is inactive. Contact the admin.');
      } else {
        setFormError('Invalid email or password');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setFieldErrors({ email: '', password: '' });
    setFormError('');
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
          <span className="font-mono-label text-amber-300">080 · BENGALURU CIVIC PORTAL</span>
          <p className="font-display text-lg lg:text-2xl font-semibold text-white">
            Report it. Track it. Get it fixed.
          </p>
          <p className="hidden sm:block text-sm text-amber-200">
            ನಮ್ಮ ಬೆಂಗಳೂರು, ನಮ್ಮ ಜವಾಬ್ದಾರಿ
          </p>
        </div>

        <div className="hidden lg:block relative z-20 mb-10">
          <ErrorBoundary fallback={null}>
            <FactRotator />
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
          <p className="font-mono-label text-accent-ink">AUTHENTICATION</p>
          <h1 className="font-display text-2xl font-semibold text-ink mt-1">Welcome back</h1>
          <p className="mt-1 text-sm text-ink-2">
            Sign in to report and track civic issues in your ward.
          </p>

          {isDemo && (
            <div className="mt-4 mi-surface-2 p-3">
              <p className="font-mono-label text-ink-2 mb-2">Demo Quick Fill</p>
              <div className="flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => fillDemo(acc)}
                    className="px-3 py-1 text-xs font-medium mi-btn-secondary"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {formError && (
            <div
              role="alert"
              className="mt-4 border border-red-600/40 bg-red-600/10 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:text-red-400"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor="login-email" className="block font-mono-label text-ink-2">
                Email
              </label>
              <input
                id="login-email"
                type="email"
                autoFocus
                autoComplete="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                }}
                placeholder="you@example.com"
                className="mt-1.5 w-full px-3.5 py-2.5 text-sm mi-input"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block font-mono-label text-ink-2">
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: '' }));
                  }}
                  placeholder="••••••••"
                  className="w-full px-3.5 py-2.5 pr-16 text-sm mi-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute inset-y-0 right-0 px-3 font-mono-label text-ink-3 hover:text-ink"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            <div className="flex items-center">
              <input
                id="login-remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 accent-[var(--accent)]"
              />
              <label htmlFor="login-remember" className="ml-2 text-sm text-ink-2">
                Remember me
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 text-sm font-medium mi-btn-primary disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 space-y-2 text-center text-sm">
            <p className="text-ink-2">
              New here?{' '}
              <Link to="/register" className="font-semibold text-accent-ink hover:underline">
                Create a citizen account
              </Link>
            </p>
            <p className="font-mono-label text-[10px] text-ink-3">
              Ward officers get their login from the admin.
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
