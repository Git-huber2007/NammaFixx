import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import { ShieldCheck, Clock, MapPin, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getRoleHomePath } from '../../utils/rolePath';
import ErrorBoundary from '../../components/ErrorBoundary';
import BengaluruSkyline from '../../components/BengaluruSkyline';
import FactRotator from '../../components/FactRotator';

const DEMO_ACCOUNTS = [
  { label: 'Citizen', roleHint: 'Report & track', email: 'asha@nammafix.in', password: 'Password@123' },
  {
    label: 'Officer',
    roleHint: 'Koramangala ward',
    email: 'officer.koramangala@nammafix.in',
    password: 'Password@123',
  },
  { label: 'Admin', roleHint: 'Citywide SLA', email: 'admin@nammafix.in', password: 'Password@123' },
];

const ROLE_PILLARS = [
  { icon: MapPin, label: 'Citizen', desc: 'Geo-pin issues & upvote nearby' },
  { icon: Clock, label: 'Ward Officer', desc: '24–96h SLA + proof-of-fix' },
  { icon: ShieldCheck, label: 'Admin', desc: 'Auto-escalation & ward audit' },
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
  const [activeDemo, setActiveDemo] = useState('');
  const [fieldErrors, setFieldErrors] = useState({ email: '', password: '' });
  const [formError, setFormError] = useState('');
  const [shakeTick, setShakeTick] = useState(0);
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
    if (!validate()) {
      setShakeTick((t) => t + 1);
      return;
    }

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
      setShakeTick((t) => t + 1);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (account) => {
    setEmail(account.email);
    setPassword(account.password);
    setActiveDemo(account.label);
    setFieldErrors({ email: '', password: '' });
    setFormError('');
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] grid lg:grid-cols-[54%_46%] bg-paper">
      <section
        aria-label="NammaFix Bengaluru visual panel"
        className="relative overflow-hidden h-44 lg:h-auto flex flex-col justify-between px-5 py-4 lg:p-12 border-b lg:border-b-0 lg:border-r border-[var(--rule)]"
      >
        <ErrorBoundary fallback={null}>
          <BengaluruSkyline variant="night" />
        </ErrorBoundary>

        <div className="relative z-20 flex flex-col gap-2">
          <span className="font-mono-label text-amber-300">080 · BENGALURU CIVIC PORTAL</span>
          <p className="font-display text-xl lg:text-3xl font-semibold text-white leading-tight">
            Report it. Track it. Get it fixed.
          </p>
          <p className="hidden sm:block text-sm text-amber-200/95">
            ನಮ್ಮ ಬೆಂಗಳೂರು, ನಮ್ಮ ಜವಾಬ್ದಾರಿ
          </p>
        </div>

        <div className="hidden lg:flex flex-col gap-5 relative z-20 mb-8">
          <div className="grid grid-cols-3 gap-2.5">
            {ROLE_PILLARS.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="border border-white/15 bg-black/35 backdrop-blur-sm p-3 text-white"
              >
                <div className="flex items-center gap-1.5 font-mono-label text-[10px] text-amber-300">
                  <Icon className="w-3.5 h-3.5" />
                  <span>{label}</span>
                </div>
                <p className="text-xs text-white/80 mt-1 leading-snug">{desc}</p>
              </div>
            ))}
          </div>

          <ErrorBoundary fallback={null}>
            <FactRotator />
          </ErrorBoundary>
        </div>
      </section>

      <main className="flex flex-col items-center justify-center px-4 py-8 sm:px-8 bg-specimen-grid">
        <motion.div
          key={shakeTick === 0 ? 'login-card' : undefined}
          initial={{ opacity: 0, y: 14 }}
          animate={
            shakeTick > 0
              ? { opacity: 1, y: 0, x: [0, -6, 5, -3, 2, 0] }
              : { opacity: 1, y: 0 }
          }
          transition={
            shakeTick > 0
              ? { duration: 0.36, ease: 'easeInOut' }
              : { duration: 0.35, ease: [0.16, 1, 0.3, 1] }
          }
          className="w-full max-w-md mi-surface p-6 sm:p-8 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono-label text-accent-ink">01 / AUTHENTICATION</p>
            <span className="font-mono-label text-[10px] text-ink-3">HTTPONLY JWT</span>
          </div>
          <h1 className="font-display text-2xl font-semibold text-ink mt-1">Sign in to NammaFix</h1>
          <p className="mt-1 text-sm text-ink-2">
            Access your ward queue, report potholes, or verify proof-of-fix photos.
          </p>

          {isDemo && (
            <div className="mt-4 mi-surface-2 p-3">
              <p className="font-mono-label text-ink-2 mb-2">Demo Quick Fill</p>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((acc) => {
                  const selected = activeDemo === acc.label;
                  return (
                    <button
                      key={acc.label}
                      type="button"
                      onClick={() => fillDemo(acc)}
                      className={`px-2.5 py-2 text-left border transition ${
                        selected
                          ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-ink'
                          : 'border-[var(--rule)] hover:border-[var(--rule-strong)] text-ink-2 hover:text-ink'
                      }`}
                    >
                      <span className="block text-xs font-semibold">{acc.label}</span>
                      <span className="block font-mono-label text-[9px] text-ink-3 mt-0.5 truncate">
                        {acc.roleHint}
                      </span>
                    </button>
                  );
                })}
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
                aria-invalid={Boolean(fieldErrors.email)}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setActiveDemo('');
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
                  aria-invalid={Boolean(fieldErrors.password)}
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

            {/* Motion Index 101-checkbox-stroke-draw */}
            <label
              htmlFor="login-remember"
              className="relative flex items-center gap-2.5 cursor-pointer select-none py-0.5"
            >
              <input
                id="login-remember"
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="sr-only peer"
              />
              <svg
                viewBox="0 0 24 24"
                aria-hidden="true"
                className="w-5 h-5 shrink-0 transition-transform duration-200 peer-checked:scale-95 peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-[var(--accent)]"
              >
                <rect
                  x="2"
                  y="2"
                  width="20"
                  height="20"
                  rx="2"
                  className="transition-colors duration-200"
                  fill={rememberMe ? 'var(--accent)' : 'transparent'}
                  stroke={rememberMe ? 'var(--accent)' : 'var(--ink-2)'}
                  strokeWidth="1.6"
                />
                <path
                  d="M6.5 12.5l3.5 3.5 7.5-8"
                  pathLength="1"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  style={{
                    strokeDasharray: 1,
                    strokeDashoffset: rememberMe ? 0 : 1,
                    transition: 'stroke-dashoffset 240ms cubic-bezier(0.16, 1, 0.3, 1)',
                  }}
                />
              </svg>
              <span className="text-sm text-ink-2">Remember me for 7 days</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 text-sm font-medium mi-btn-primary disabled:opacity-50"
            >
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[var(--rule)] space-y-2.5 text-center text-sm">
            <p className="text-ink-2">
              New here?{' '}
              <Link to="/register" className="font-semibold text-accent-ink hover:underline">
                Create a citizen account
              </Link>
            </p>
            <Link
              to="/track"
              className="inline-flex items-center justify-center gap-1.5 font-mono-label text-xs text-ink-2 hover:text-accent-ink transition-colors"
            >
              <span>Just checking a complaint? Track by Ticket ID</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <p className="font-mono-label text-[10px] text-ink-3">
              Ward officers receive credentials from the BBMP Admin.
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
