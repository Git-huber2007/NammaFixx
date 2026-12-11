import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getRoleHomePath } from '../../utils/rolePath';
import ErrorBoundary from '../../components/ErrorBoundary';
import BengaluruSkyline from '../../components/BengaluruSkyline';
import FactRotator from '../../components/FactRotator';

const DEMO_ACCOUNTS = [
  {
    id: 'citizen',
    label: 'Citizen',
    roleHint: 'Report & upvote',
    email: 'asha@nammafix.in',
    password: 'Password@123',
  },
  {
    id: 'officer',
    label: 'Officer',
    roleHint: 'Koramangala ward',
    email: 'officer.koramangala@nammafix.in',
    password: 'Password@123',
  },
  {
    id: 'admin',
    label: 'Admin',
    roleHint: 'Citywide SLA',
    email: 'admin@nammafix.in',
    password: 'Password@123',
  },
];

const PIPELINE_STEPS = [
  { icon: MapPin, title: 'Geo-Pin & Photo', sub: '50m duplicate check' },
  { icon: Clock, title: '24–96h Ward SLA', sub: 'Auto-assigned officer' },
  { icon: ShieldCheck, title: 'Proof of Fix', sub: 'After-photo + rating' },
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
    setActiveDemo(account.id);
    setFieldErrors({ email: '', password: '' });
    setFormError('');
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] grid lg:grid-cols-[52%_48%] bg-paper">
      {/* Left Visual Storytelling & Live Dispatch Panel */}
      <section
        aria-label="NammaFix Bengaluru visual panel"
        className="relative overflow-hidden min-h-[11.5rem] lg:min-h-full flex flex-col justify-between px-6 py-5 lg:p-12 border-b lg:border-b-0 lg:border-r border-[var(--rule)]"
      >
        <ErrorBoundary fallback={null}>
          <BengaluruSkyline variant="night" />
        </ErrorBoundary>

        {/* Subtle warm editorial radial highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#e8481f]/20 blur-3xl z-10"
        />

        <div className="relative z-20 flex flex-col gap-2.5 max-w-lg">
          <div className="inline-flex items-center gap-2 w-fit px-2.5 py-1 border border-amber-300/30 bg-black/40 backdrop-blur-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono-label text-[10px] text-amber-200 tracking-widest">
              080 · BENGALURU CIVIC DISPATCH
            </span>
          </div>
          <h2 className="font-display text-2xl lg:text-4xl font-semibold text-white leading-[1.12] tracking-tight">
            Every pothole &amp; streetlight gets an owner, a deadline, and proof.
          </h2>
          <p className="hidden sm:block text-sm text-amber-200/90 font-medium">
            ನಮ್ಮ ಬೆಂಗಳೂರು, ನಮ್ಮ ಜವಾಬ್ದಾರಿ — Our Bengaluru, our responsibility
          </p>
        </div>

        {/* Live Dispatch Preview Card + 3-Step Accountability Strip (Desktop) */}
        <div className="hidden lg:flex flex-col gap-4 relative z-20 mb-8 max-w-xl">
          <div className="border border-white/15 bg-[#12100d]/75 backdrop-blur-md p-4 text-white shadow-2xl">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="font-mono text-[11px] px-2 py-0.5 bg-[#e8481f] text-white font-semibold">
                  NF-2026-000142
                </span>
                <span className="font-mono-label text-[10px] text-white/70">
                  WARD #151 · KORAMANGALA
                </span>
              </div>
              <span className="inline-flex items-center gap-1 font-mono-label text-[10px] text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" /> SLA ON TRACK · 18H LEFT
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5 pt-3">
              {PIPELINE_STEPS.map(({ icon: Icon, title, sub }, idx) => (
                <div key={title} className="bg-white/5 border border-white/10 p-2.5">
                  <div className="flex items-center justify-between text-amber-300 mb-1">
                    <Icon className="w-3.5 h-3.5" />
                    <span className="font-mono text-[10px] text-white/40">0{idx + 1}</span>
                  </div>
                  <p className="text-xs font-semibold text-white">{title}</p>
                  <p className="text-[11px] text-white/65 mt-0.5 leading-snug">{sub}</p>
                </div>
              ))}
            </div>
          </div>

          <ErrorBoundary fallback={null}>
            <FactRotator />
          </ErrorBoundary>
        </div>
      </section>

      {/* Right Auth Workspace */}
      <main className="relative flex flex-col items-center justify-center px-4 py-8 sm:px-10 bg-specimen-grid">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={
            shakeTick > 0
              ? { opacity: 1, y: 0, x: [0, -7, 6, -4, 3, 0] }
              : { opacity: 1, y: 0 }
          }
          transition={
            shakeTick > 0
              ? { duration: 0.36, ease: 'easeInOut' }
              : { duration: 0.4, ease: [0.16, 1, 0.3, 1] }
          }
          className="relative w-full max-w-[27.5rem] mi-surface p-6 sm:p-8 shadow-[0_24px_60px_-20px_rgba(23,20,15,0.18)]"
        >
          {/* Editorial top accent bar */}
          <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#e8481f] via-[#d97706] to-[#0f766e]" />

          <div className="flex items-center justify-between gap-2 pt-1">
            <span className="inline-flex items-center gap-1.5 font-mono-label text-accent-ink">
              <Sparkles className="w-3 h-3" /> 01 / PORTAL SIGN IN
            </span>
            <span className="font-mono-label text-[10px] px-2 py-0.5 border border-[var(--rule)] text-ink-3">
              HTTPONLY JWT
            </span>
          </div>

          <h1 className="font-display text-3xl font-semibold text-ink mt-2 tracking-tight">
            Welcome back
          </h1>
          <p className="mt-1 text-sm text-ink-2">
            Sign in as a citizen, ward officer, or BBMP admin.
          </p>

          {isDemo && (
            <div className="mt-5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="font-mono-label text-[10px] text-ink-3">
                  DEMO QUICK FILL (1-CLICK)
                </span>
                {activeDemo && (
                  <span className="font-mono-label text-[10px] text-accent-ink">
                    READY TO SIGN IN
                  </span>
                )}
              </div>
              <div className="grid grid-cols-3 p-1 bg-paper-2 border border-[var(--rule)] gap-1">
                {DEMO_ACCOUNTS.map((acc) => {
                  const selected = activeDemo === acc.id;
                  return (
                    <button
                      key={acc.id}
                      type="button"
                      onClick={() => fillDemo(acc)}
                      className={`relative px-2 py-2 text-center transition-colors ${
                        selected ? 'text-white' : 'text-ink-2 hover:text-ink'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="demoRolePill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 bg-ink"
                        />
                      )}
                      <span className="relative z-10 block text-xs font-semibold">{acc.label}</span>
                      <span
                        className={`relative z-10 block font-mono-label text-[9px] mt-0.5 truncate ${
                          selected ? 'text-white/75' : 'text-ink-3'
                        }`}
                      >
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
              className="mt-4 border-l-2 border-red-600 bg-red-600/10 px-3.5 py-2.5 text-sm font-medium text-red-700 dark:text-red-400"
            >
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {/* Floating-label Email */}
            <div>
              <div className="relative">
                <Mail className="w-4 h-4 text-ink-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                  placeholder=" "
                  className="peer w-full pl-10 pr-3.5 pt-5 pb-2 text-sm mi-input"
                />
                <label
                  htmlFor="login-email"
                  className="pointer-events-none absolute left-10 top-1.5 font-mono-label text-[10px] text-ink-3 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-xs peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-accent-ink"
                >
                  Email Address
                </label>
              </div>
              {fieldErrors.email && (
                <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
              )}
            </div>

            {/* Floating-label Password */}
            <div>
              <div className="relative">
                <Lock className="w-4 h-4 text-ink-3 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                  placeholder=" "
                  className="peer w-full pl-10 pr-12 pt-5 pb-2 text-sm mi-input"
                />
                <label
                  htmlFor="login-password"
                  className="pointer-events-none absolute left-10 top-1.5 font-mono-label text-[10px] text-ink-3 transition-all peer-placeholder-shown:top-3.5 peer-placeholder-shown:text-xs peer-focus:top-1.5 peer-focus:text-[10px] peer-focus:text-accent-ink"
                >
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 px-3 text-ink-3 hover:text-ink transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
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
              <span className="text-sm text-ink-2">Keep me signed in for 7 days</span>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="group w-full py-3 text-sm font-semibold mi-btn-primary inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <span>{submitting ? 'Signing in...' : 'Sign in to dashboard'}</span>
              {!submitting && (
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-[var(--rule)] space-y-3">
            <p className="text-center text-sm text-ink-2">
              New citizen?{' '}
              <Link to="/register" className="font-semibold text-accent-ink hover:underline">
                Create free account
              </Link>
            </p>

            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/track"
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 border border-[var(--rule)] hover:bg-paper-2 font-mono-label text-[10px] text-ink-2 hover:text-ink transition-colors"
              >
                <Search className="w-3 h-3" /> Track Ticket
              </Link>
              <Link
                to="/scorecard"
                className="flex items-center justify-center gap-1.5 py-2 px-2.5 border border-[var(--rule)] hover:bg-paper-2 font-mono-label text-[10px] text-ink-2 hover:text-ink transition-colors"
              >
                <BarChart3 className="w-3 h-3" /> Ward Scorecard
              </Link>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
