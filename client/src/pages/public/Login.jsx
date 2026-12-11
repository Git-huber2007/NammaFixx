import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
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
      const loggedInUser = await login({
        email: email.trim(),
        password,
        rememberMe,
      });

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
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-[55%_45%]">
      {/* LEFT PANEL: Bengaluru Skyline (160px on mobile, 55% full height on lg+) */}
      <section
        aria-label="NammaFix Bengaluru visual panel"
        className="relative overflow-hidden h-40 lg:h-auto flex flex-col justify-between px-5 py-4 lg:p-12 bg-teal-950"
      >
        <ErrorBoundary fallback={null}>
          <BengaluruSkyline variant="night" />
        </ErrorBoundary>

        <div className="relative z-20 flex flex-col gap-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 w-fit rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-amber-400 text-teal-950 font-extrabold text-sm shadow">
              NF
            </span>
            <span className="text-xl font-bold tracking-tight text-white">NammaFix</span>
          </Link>

          <p className="text-sm lg:text-lg font-medium text-teal-50">
            Report it. Track it. Get it fixed.
          </p>
          <p className="hidden sm:block text-sm lg:text-base font-medium text-amber-200">
            ನಮ್ಮ ಬೆಂಗಳೂರು, ನಮ್ಮ ಜವಾಬ್ದಾರಿ
          </p>
        </div>

        <div className="hidden lg:block relative z-20 mb-12">
          <ErrorBoundary fallback={null}>
            <FactRotator />
          </ErrorBoundary>
        </div>
      </section>

      {/* RIGHT PANEL: Login Form */}
      <main className="relative z-10 flex flex-col items-center justify-center bg-slate-50 px-4 py-8 sm:px-8">
        <div className="w-full max-w-md rounded-2xl bg-white p-6 sm:p-8 shadow-lg border border-slate-200/80">
          <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
          <p className="mt-1 text-sm text-slate-600">
            Sign in to report and track civic issues in your ward
          </p>

          {isDemo && (
            <div className="mt-4 rounded-xl bg-teal-50 border border-teal-200 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-teal-800 mb-2">
                Demo Quick Fill
              </p>
              <div className="flex flex-wrap gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.label}
                    type="button"
                    onClick={() => fillDemo(acc)}
                    className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-teal-800 border border-teal-300 hover:bg-teal-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div aria-live="polite" className="mt-4">
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
              >
                {formError}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-800">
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
                aria-invalid={Boolean(fieldErrors.email)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
              />
              {fieldErrors.email && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label htmlFor="login-password" className="block text-sm font-medium text-slate-800">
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
                  aria-invalid={Boolean(fieldErrors.password)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-14 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-xs font-medium text-slate-500 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 rounded-r-lg"
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
              {fieldErrors.password && (
                <p className="mt-1 text-xs font-medium text-red-600">{fieldErrors.password}</p>
              )}
            </div>

            <div className="flex items-center">
              <input
                id="login-remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
              />
              <label htmlFor="login-remember" className="ml-2 text-sm text-slate-700">
                Remember me
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-teal-800 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 space-y-2 text-center text-sm">
            <p className="text-slate-600">
              New here?{' '}
              <Link to="/register" className="font-semibold text-teal-700 hover:underline">
                Create a citizen account
              </Link>
            </p>
            <p className="text-xs text-slate-500">
              Ward officers get their login from the admin.
            </p>
          </div>
        </div>

        <footer className="mt-6 text-center text-xs text-slate-500">
          Built for Bengaluru &middot; CIA3 project &middot; Not an official GBA service
        </footer>
      </main>
    </div>
  );
}
