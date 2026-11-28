import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { Zap, ArrowRight, ShieldCheck, BarChart3, QrCode, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const Auth = () => {
  const location = useLocation();
  const pendingUrl = location.state?.pendingUrl;
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const refCode = searchParams.get('ref');
    if (refCode) {
      localStorage.setItem('referral_code', refCode);
    }
  }, [location.search]);

  const { loginWithGoogle, user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  useEffect(() => {
    if (user) {
      navigate(pendingUrl ? '/links' : '/dashboard', {
        replace: true,
        state: pendingUrl ? { pendingUrl } : undefined,
      });
    }
  }, [user, pendingUrl, navigate]);

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await loginWithGoogle();
      toast('Welcome back!', 'success');
    } catch (err) {
      console.error(err);
      toast('Authentication failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary text-[#f4f4f6] grid lg:grid-cols-2 relative overflow-hidden">
      {/* Left Brand Panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-bg-secondary border-r border-white/[0.06] relative overflow-hidden">
        <div className="absolute -top-32 -left-32 w-96 h-96 bg-purple/10 blur-[130px] rounded-full pointer-events-none" />
        <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-cyan/10 blur-[130px] rounded-full pointer-events-none" />

        <Link to="/" className="flex items-center gap-2.5 relative z-10 w-fit">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple to-purple-dark flex items-center justify-center text-[#04120c]">
            <Zap size={18} fill="currentColor" />
          </div>
          <span className="font-display text-xl font-extrabold tracking-tight text-white">
            kkone<span className="text-purple-light">url</span>
          </span>
        </Link>

        <div className="max-w-md space-y-8 relative z-10">
          <h2 className="text-4xl font-extrabold leading-tight tracking-tight text-white">
            Your command center for <span className="gradient-text">smart links & analytics.</span>
          </h2>
          <div className="space-y-4">
            {[
              { icon: <BarChart3 size={16} className="text-purple-light" />, text: 'Real-time click, geo, and device telemetry' },
              { icon: <QrCode size={16} className="text-cyan" />, text: 'Instant branded QR codes for every link' },
              { icon: <ShieldCheck size={16} className="text-green" />, text: 'Password gates, A/B testing & link expiry' },
            ].map((item) => (
              <div key={item.text} className="flex items-center gap-3 text-sm text-white/65">
                <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.07] flex items-center justify-center shrink-0">
                  {item.icon}
                </div>
                <span>{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-white/30 relative z-10">© {new Date().getFullYear()} KKOneURL • Secured by Firebase Auth</p>
      </div>

      {/* Right Sign-in Panel */}
      <div className="flex flex-col justify-center items-center p-6 sm:p-12 relative">
        <Link
          to="/"
          className="absolute top-6 left-6 inline-flex items-center gap-2 text-xs font-semibold text-white/50 hover:text-white transition-colors"
        >
          <ArrowLeft size={14} /> Back to home
        </Link>

        <div className="w-full max-w-sm animate-fade-in">
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple to-purple-dark flex items-center justify-center text-[#04120c]">
              <Zap size={20} fill="currentColor" />
            </div>
            <span className="font-display text-2xl font-extrabold text-white">
              kkone<span className="text-purple-light">url</span>
            </span>
          </div>

          <div className="rounded-2xl bg-bg-card border border-white/[0.08] p-8 shadow-[0_24px_60px_rgba(0,0,0,0.5)]">
            <h1 className="text-2xl font-extrabold text-white mb-1.5">Sign in to KKOneURL</h1>
            <p className="text-sm text-white/45 mb-7">
              {pendingUrl ? 'Sign in to shorten and save your link.' : 'Access your links, QR studio, and analytics.'}
            </p>

            <button
              onClick={handleGoogleLogin}
              disabled={loading}
              className={`btn btn-primary w-full !py-3.5 !rounded-xl ${loading ? 'opacity-60 cursor-wait' : ''}`}
            >
              {loading ? (
                'Authenticating...'
              ) : (
                <>
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
                    <path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.66l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 12-4.53z" />
                  </svg>
                  Continue with Google
                  <ArrowRight size={15} />
                </>
              )}
            </button>

            <p className="mt-6 text-center text-[11px] text-white/35 leading-relaxed">
              By continuing, you agree to our{' '}
              <Link to="/terms" className="text-white/60 hover:text-white underline">Terms</Link> and{' '}
              <Link to="/privacy" className="text-white/60 hover:text-white underline">Privacy Policy</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Auth;
