import { useState } from 'react';
import { Sparkles, CreditCard, Zap, Shield, BarChart3, Globe, Crown, Lock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { PayPalButtons } from '@paypal/react-paypal-js';
import * as api from '../api';

const Upgrade = () => {
  const { profile, refreshProfile, user } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const [method, setMethod] = useState('domestic');

  const handleRazorpayPayment = async () => {
    try {
      if (!window.Razorpay) {
        toast('Payment gateway failed to load. Please refresh.', 'error');
        return;
      }
      setLoading(true);
      const amount = 399;
      const userId = profile?.id || user?.uid;
      const { data: order } = await api.createRazorpayOrder(amount, userId);

      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: order.amount,
        currency: order.currency,
        name: 'KKOneURL Pro',
        description: '1 Month Pro Subscription',
        image: '/favicon.svg',
        order_id: order.id,
        handler: async function (response) {
          try {
            await api.verifyRazorpayPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              userId: userId
            });
            await refreshProfile();
            toast('Payment successful! Pro activated.', 'success');
          } catch {
            toast('Payment verification failed. Contact support if charged.', 'error');
          }
        },
        prefill: { name: profile?.displayName || '', email: user?.email || '' },
        theme: { color: '#10b981' },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch {
      toast('Payment Failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  if (profile?.plan === 'pro') {
    return (
      <div className="max-w-2xl mx-auto py-20 px-6 text-center animate-fade-in">
        <div className="w-16 h-16 bg-purple/15 border border-purple/30 rounded-2xl flex items-center justify-center text-purple-light mx-auto mb-6">
          <Crown size={30} />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-3 text-white">Pro Membership Active</h1>
        <p className="text-white/50 text-sm sm:text-base mb-8">Your workspace has full access to unlimited links, custom slugs, and deep analytics.</p>
        <div className="inline-flex items-center gap-2 px-5 py-2.5 bg-bg-card rounded-xl border border-white/[0.08] text-purple-light font-mono text-xs">
          <CheckCircle2 size={14} />
          {profile.proUntil ? `Valid until ${new Date(profile.proUntil).toLocaleDateString()}` : 'Active Pro Plan'}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-2 bg-bg-card border border-white/[0.08] rounded-3xl overflow-hidden shadow-2xl">
        {/* Left: Plan Benefits */}
        <div className="p-8 sm:p-12 space-y-8 bg-gradient-to-br from-purple/[0.08] via-transparent to-cyan/[0.04]">
          <div className="space-y-4">
            <span className="badge bg-purple/15 text-purple-light border border-purple/25 text-[11px] uppercase tracking-wider">
              <Sparkles size={12} /> KKOneURL Pro
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Unlock unlimited scale.
            </h1>
            <p className="text-white/50 text-sm leading-relaxed">
              Remove all link caps and unlock custom slugs, rich media bio embeds, geo-analytics, and REST API keys.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: <Zap size={16} />, text: 'Unlimited Short Links & Custom Slugs' },
              { icon: <BarChart3 size={16} />, text: 'Deep Country, Device & Browser Analytics' },
              { icon: <Globe size={16} />, text: 'Custom Bio Page Themes & Media Embeds' },
              { icon: <Shield size={16} />, text: 'Developer REST API Access' }
            ].map((f) => (
              <div key={f.text} className="flex items-center gap-3 text-sm text-white/75">
                <div className="w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-purple-light shrink-0">
                  {f.icon}
                </div>
                <span className="font-medium">{f.text}</span>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-white/[0.06] flex items-center gap-2.5 text-white/35 text-xs">
            <Lock size={14} />
            <span>256-bit encrypted checkout • Cancel anytime</span>
          </div>
        </div>

        {/* Right: Checkout */}
        <div className="p-8 sm:p-12 bg-bg-secondary/70 flex flex-col justify-center space-y-8 border-t lg:border-t-0 lg:border-l border-white/[0.06]">
          <div className="space-y-6">
            <div className="flex p-1 bg-bg-primary rounded-xl border border-white/[0.08]">
              <button
                onClick={() => setMethod('domestic')}
                className={`flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all ${method === 'domestic' ? 'bg-white/[0.1] text-white' : 'text-white/40 hover:text-white'}`}
              >
                India (INR)
              </button>
              <button
                onClick={() => setMethod('global')}
                className={`flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all ${method === 'global' ? 'bg-white/[0.1] text-white' : 'text-white/40 hover:text-white'}`}
              >
                International (USD)
              </button>
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-extrabold text-white tracking-tight">
                  {method === 'domestic' ? '₹399' : '$5.00'}
                </span>
                <span className="text-white/40 text-sm font-medium">/ month</span>
              </div>
              <p className="text-white/40 text-xs mt-1.5">Instant activation upon payment verification.</p>
            </div>
          </div>

          <div>
            {method === 'domestic' ? (
              <button
                onClick={handleRazorpayPayment}
                disabled={loading}
                className="btn btn-primary w-full !py-3.5 !rounded-xl"
              >
                <CreditCard size={17} /> {loading ? 'Initializing...' : 'Pay with Razorpay'}
              </button>
            ) : (
              <div className="rounded-2xl border border-white/[0.08] bg-bg-primary/60 p-5 space-y-3">
                <p className="text-[11px] font-semibold text-white/40 text-center uppercase tracking-wider">PayPal Subscription</p>
                <PayPalButtons
                  style={{ label: 'subscribe', layout: 'vertical', color: 'blue', shape: 'rect', height: 45 }}
                  createSubscription={(data, actions) => {
                    return actions.subscription.create({
                      plan_id: 'P-6XB22278MB2849041NICLVSA',
                      custom_id: profile?.id || user?.uid
                    });
                  }}
                  onApprove={async (data) => {
                    try {
                      await api.verifyPayPalSubscription(data.subscriptionID);
                      await refreshProfile();
                      toast('Global Pro Activated!', 'success');
                    } catch {
                      toast('PayPal verification failed. Contact support if charged.', 'error');
                    }
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Upgrade;
