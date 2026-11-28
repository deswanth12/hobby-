import React, { useState } from 'react';
import { useNavigate, useLocation, Link, Navigate } from 'react-router-dom';
import { 
  Lock, 
  User, 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  AlertCircle, 
  ArrowLeft, 
  KeyRound, 
  Mail, 
  CheckCircle2, 
  Database,
  Cloud 
} from 'lucide-react';
import { adminStorage } from '../../services/adminStorage';
import { SEOHead } from '../../components/SEOHead';
import { ADMIN_ROUTES, IS_ADMIN_CONFIGURED } from '../../config/adminConfig';

export const AdminLoginPage: React.FC = () => {
  if (!IS_ADMIN_CONFIGURED) {
    return <Navigate to="/" replace />;
  }
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password Reset Modal states
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [resetStatus, setResetStatus] = useState<{ loading: boolean; message?: string; success?: boolean }>({
    loading: false,
  });

  const navigate = useNavigate();
  const location = useLocation();

  const isCloud = adminStorage.isCloudConnected();

  const emailInputRef = React.useRef<HTMLInputElement | null>(null);

  // Autofocus preserving mobile usability and screen reader accessibility
  React.useEffect(() => {
    const hasFinePointer = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: fine)').matches;
    const isTouchDevice = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
    const isMobileWidth = typeof window !== 'undefined' && window.innerWidth < 768;
    if (hasFinePointer && !isTouchDevice && !isMobileWidth && emailInputRef.current) {
      emailInputRef.current.focus({ preventScroll: true });
    }
  }, []);

  // Redirect target after successful login
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || ADMIN_ROUTES.root;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      const res = await adminStorage.authenticateAsync(username, password);
      if (res.success) {
        navigate(from, { replace: true });
      } else {
        setError(res.error || 'Authentication failed. Please verify credentials.');
      }
    } catch {
      setError('An unexpected error occurred during authentication.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetStatus({ loading: true });

    try {
      const res = await adminStorage.requestPasswordReset(resetEmail);
      setResetStatus({
        loading: false,
        success: res.success,
        message: res.message,
      });
    } catch (err) {
      setResetStatus({
        loading: false,
        success: false,
        message: (err as Error).message || 'Failed to dispatch password reset request.',
      });
    }
  };


  return (
    <div className="min-h-screen bg-[#071B14] relative overflow-hidden flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-[#B49A64]/30 selection:text-[#F1EBDD]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, rgba(180,154,100,0.16), transparent 45%), radial-gradient(circle at 80% 80%, rgba(24,53,41,0.7), transparent 50%)',
        }}
      />
      <SEOHead title="Admin Login — Practice Console" description="Authorized Administrative Access" noIndex={true} />

      <div className="relative z-10 sm:mx-auto sm:w-full sm:max-w-md px-4 animate-fadeIn">
        {/* Return to Public Website */}
        <div className="mb-6 flex items-center justify-between gap-2">
          <Link
            to="/"
            className="inline-flex items-center text-xs font-semibold text-[#D8D0BE] hover:text-[#B49A64] transition-colors min-h-[44px]"
          >
            <ArrowLeft className="w-4 h-4 mr-1.5" />
            Return to Public Website
          </Link>

          {isCloud ? (
            <span className="inline-flex items-center gap-1.5 text-[10px] text-emerald-200 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-1 rounded-full font-bold">
              <Cloud className="w-3 h-3 text-emerald-400" /> Supabase DB Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-[10px] text-[#D8D0BE] bg-[#0B241C] border border-[#B49A64]/30 px-2.5 py-1 rounded-full font-semibold">
              <Database className="w-3 h-3 text-[#B49A64]" /> Local Storage Mode
            </span>
          )}
        </div>

        {/* Firm Crest & Header */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-[#FAF7F0] border border-[#B49A64]/60 shadow-lg mb-4 p-1.5">
            <img src="/brand/ca-india-logo.png" alt="Official CA India Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#F1EBDD] tracking-normal">
            Kavitha & Associates
          </h1>
          <p className="text-[11px] font-mono uppercase tracking-widest text-[#B49A64] font-bold mt-1">
            Practice Management Console • CA Kavitha Vijay
          </p>
        </div>

        {/* Login Box */}
        <div className="mt-7 bg-[#FAF7F0] py-8 px-6 sm:px-10 shadow-2xl rounded-2xl border border-[#B49A64]/40 surface-sheen">
          <div className="flex items-center gap-2.5 mb-6 pb-4 border-b border-[#D8D0BE]">
            <div className="w-9 h-9 rounded-xl bg-[#071B14] text-[#B49A64] flex items-center justify-center shrink-0 border border-[#B49A64]/30">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-serif font-bold text-[#071B14]">Authorized Partner Login</h2>
              <p className="text-xs text-[#525954]">Sign in to manage enquiries and published practice data</p>
            </div>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{error}</div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="username" className="block text-xs font-bold uppercase tracking-wider text-[#071B14] mb-1.5">
                Username / Email ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7E5E1E]">
                  <User className="w-4 h-4" />
                </div>
                <input
                  ref={emailInputRef}
                  id="username"
                  name="username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. kavitha or cakavithasrj@gmail.com"
                  className="w-full min-h-[44px] pl-10 pr-4 py-2.5 text-sm rounded-xl border border-[#D8D0BE] focus:outline-none focus:ring-2 focus:ring-[#B49A64]/25 focus:border-[#071B14] transition-colors duration-200 bg-white text-[#071B14] placeholder-[#525954]/60"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="password" className="block text-xs font-bold uppercase tracking-wider text-[#071B14]">
                  Access Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowResetModal(true)}
                  className="text-xs text-[#7E5E1E] hover:text-[#071B14] font-semibold transition-colors min-h-[32px]"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#7E5E1E]">
                  <KeyRound className="w-4 h-4" />
                </div>
                <input
                  id="password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter security password"
                  className="w-full min-h-[44px] pl-10 pr-10 py-2.5 text-sm rounded-xl border border-[#D8D0BE] focus:outline-none focus:ring-2 focus:ring-[#B49A64]/25 focus:border-[#071B14] transition-colors duration-200 bg-white text-[#071B14] placeholder-[#525954]/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#525954] hover:text-[#071B14] focus:outline-none min-w-[44px] justify-center"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full min-h-[46px] flex justify-center items-center py-3 px-4 border border-[#B49A64]/50 rounded-xl shadow-sm text-sm font-bold text-[#F1EBDD] bg-[#071B14] hover:bg-[#183529] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#B49A64] transition-all duration-200 disabled:opacity-50 btn-tactile"
              >
                {isSubmitting ? 'Authenticating Session...' : 'Enter Practice Dashboard →'}
              </button>
            </div>
          </form>

          {/* Development Mode Notice (Strict Zero-Credential Display) */}
          {import.meta.env.DEV && (
            <div className="mt-6 pt-5 border-t border-[#D8D0BE] text-center">
              <span className="text-[11px] font-medium text-[#525954]">
                Development Mode: Practice authentication verified server-side.
              </span>
            </div>
          )}
        </div>

        {/* Security Policy Badge */}
        <div className="mt-6 text-center text-xs text-[#AAB4A0] flex items-center justify-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-[#B49A64]" />
          <span>Restricted Portal • Row Level Security • 15-Min Lockout Protection</span>
        </div>
      </div>

      {/* =========================================================================
          PASSWORD RECOVERY MODAL
          ========================================================================= */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#FAF7F0] rounded-2xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-[#B49A64]/40">
            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#D8D0BE]">
              <Mail className="w-5 h-5 text-[#071B14]" />
              <h3 className="text-base font-serif font-bold text-[#071B14]">Password Recovery</h3>
            </div>

            <p className="text-xs text-[#525954] leading-relaxed mb-4">
              Enter your registered practice email address. When connected to Supabase Auth, a secure password recovery link will be dispatched to your inbox.
            </p>

            {resetStatus.message && (
              <div className={`mb-4 p-3.5 rounded-xl text-xs flex items-start gap-2 ${
                resetStatus.success 
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                  : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {resetStatus.success ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                )}
                <div className="leading-relaxed">{resetStatus.message}</div>
              </div>
            )}

            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#071B14] mb-1">
                  Registered Email Address:
                </label>
                <input
                  type="email"
                  required
                  value={resetEmail}
                  onChange={(e) => setResetEmail(e.target.value)}
                  placeholder="e.g. cakavithasrj@gmail.com"
                  className="w-full min-h-[44px] text-xs p-3 rounded-xl border border-[#D8D0BE] bg-white focus:outline-none focus:border-[#071B14]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowResetModal(false);
                    setResetStatus({ loading: false });
                  }}
                  className="min-h-[44px] px-4 py-2 text-xs font-semibold text-[#525954] hover:bg-[#F1EBDD] rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetStatus.loading}
                  className="min-h-[44px] px-5 py-2 text-xs font-bold text-[#F1EBDD] bg-[#071B14] hover:bg-[#183529] rounded-xl transition-colors duration-200 disabled:opacity-50"
                >
                  {resetStatus.loading ? 'Dispatching...' : 'Send Recovery Link'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
