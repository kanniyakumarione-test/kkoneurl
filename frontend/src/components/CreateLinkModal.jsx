import { useState } from 'react';
import {
  X, Link2, Lock, Clock, Globe, Smartphone, Check, Eye, EyeOff, Sparkles, Split, ArrowRight, Copy
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import BrandMark from './BrandMark';

const TABS = [
  { id: 'general', label: 'General' },
  { id: 'security', label: 'Security' },
  { id: 'routing', label: 'Routing' },
];

const CreateLinkModal = ({ onClose, onAdd, initialUrl }) => {
  const { profile, isAdmin } = useAuth();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [createdLink, setCreatedLink] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    originalUrl: initialUrl || '',
    customSlug: '',
    title: '',
    password: '',
    expiresAt: '',
    tags: '',
    iosUrl: '',
    androidUrl: '',
    abEnabled: false,
    urlB: '',
    abSplit: 50,
  });

  const isPro = profile?.plan === 'pro' || isAdmin;

  const handleCreate = async () => {
    if (!form.originalUrl.trim()) return toast('Destination URL is required', 'error');
    setLoading(true);

    try {
      const newLink = await onAdd({
        originalUrl: form.originalUrl,
        customSlug: form.customSlug.trim(),
        title: form.title,
        password: form.password,
        expiresAt: form.expiresAt,
        tags: form.tags,
        device_routing: {
          ios: form.iosUrl,
          android: form.androidUrl
        },
        ab_test: {
          enabled: form.abEnabled,
          url_b: form.urlB,
          split: Number(form.abSplit) || 50
        }
      });

      setCreatedLink(newLink);
      setStep(2);
    } catch {
      // Toast handled in App.jsx
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-6">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-md" onClick={onClose} />

      <div className="relative w-full max-w-2xl bg-bg-card border-t sm:border border-white/[0.09] rounded-t-3xl sm:rounded-2xl shadow-[0_32px_90px_rgba(0,0,0,0.75)] overflow-hidden animate-fade-in flex flex-col max-h-[92dvh] sm:max-h-[88vh]">
        {/* Sticky Header */}
        <div className="px-5 sm:px-6 py-4 border-b border-white/[0.07] bg-bg-secondary/80 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <BrandMark size={30} className="shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white leading-tight truncate">
                {step === 1 ? 'Create Short Link' : 'Link Created'}
              </h2>
              <p className="text-xs text-white/45 truncate">
                {step === 1 ? 'Shorten & configure your URL' : 'Your branded link is live'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-white/40 hover:text-white hover:bg-white/[0.06] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {step === 1 ? (
          <>
            {/* Tab Bar */}
            <div className="px-5 sm:px-6 pt-2 border-b border-white/[0.06] bg-bg-secondary/40 flex gap-2 shrink-0">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 sm:flex-none px-3 sm:px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap text-center transition-all ${
                    activeTab === tab.id
                      ? 'border-purple-light text-white'
                      : 'border-transparent text-white/45 hover:text-white/80'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Scrollable Body */}
            <div className="p-5 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5">
              {activeTab === 'general' && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/70">Destination URL <span className="text-pink">*</span></label>
                    <div className="relative">
                      <Link2 size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
                      <input
                        className="input !pl-10"
                        placeholder="https://example.com/your-long-url"
                        value={form.originalUrl}
                        onChange={e => setForm({ ...form, originalUrl: e.target.value })}
                        autoFocus
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/70 flex items-center justify-between">
                      <span>Custom Slug</span>
                      {!isPro && (
                        <span className="badge bg-purple/10 border border-purple/25 text-purple-light text-[10px]">
                          <Sparkles size={10} /> Pro Feature
                        </span>
                      )}
                    </label>
                    <div className={`flex items-center rounded-xl bg-bg-secondary/90 border border-white/[0.09] focus-within:border-purple/70 overflow-hidden ${!isPro ? 'opacity-65' : ''}`}>
                      <span className="px-3.5 py-3 text-xs font-mono text-white/35 bg-white/[0.02] border-r border-white/[0.07] shrink-0 hidden sm:inline">
                        kkoneurl.kanniyakumarione.com/
                      </span>
                      <input
                        className="bg-transparent border-none outline-none px-3.5 py-3 text-sm text-white w-full font-mono placeholder:text-white/25"
                        placeholder={isPro ? 'custom-slug' : 'Auto-generated (Pro for custom)'}
                        value={form.customSlug}
                        onChange={e => {
                          if (!isPro) {
                            toast('Custom slugs require a Pro subscription.', 'info');
                            return;
                          }
                          setForm({ ...form, customSlug: e.target.value.toLowerCase().replace(/\s+/g, '-') });
                        }}
                        readOnly={!isPro}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/70">Title <span className="text-white/30 font-normal">(optional)</span></label>
                    <input
                      className="input"
                      placeholder="e.g. Spring Launch Campaign"
                      value={form.title}
                      onChange={e => setForm({ ...form, title: e.target.value })}
                    />
                  </div>
                </>
              )}

              {activeTab === 'security' && (
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/70 flex items-center gap-1.5">
                      <Lock size={13} className="text-orange" /> Password Gate
                    </label>
                    <div className="relative">
                      <input
                        className="input !pr-10"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Leave blank for public"
                        value={form.password}
                        onChange={e => setForm({ ...form, password: e.target.value })}
                      />
                      <button
                        type="button"
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white transition-colors"
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                    <p className="text-[11px] text-white/35">Visitors must enter this password before redirecting.</p>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/70 flex items-center gap-1.5">
                      <Clock size={13} className="text-cyan" /> Expiration Date
                    </label>
                    <input
                      className="input"
                      type="date"
                      value={form.expiresAt}
                      onChange={e => setForm({ ...form, expiresAt: e.target.value })}
                    />
                    <p className="text-[11px] text-white/35">Link automatically stops redirecting after this date.</p>
                  </div>
                </div>
              )}

              {activeTab === 'routing' && (
                <div className="space-y-5">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-white/70 flex items-center gap-1.5">
                        <Smartphone size={13} className="text-purple-light" /> iOS Redirect
                      </label>
                      <input
                        className="input"
                        placeholder="https://apps.apple.com/..."
                        value={form.iosUrl || ''}
                        onChange={e => setForm({ ...form, iosUrl: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-white/70 flex items-center gap-1.5">
                        <Globe size={13} className="text-cyan" /> Android Redirect
                      </label>
                      <input
                        className="input"
                        placeholder="https://play.google.com/..."
                        value={form.androidUrl || ''}
                        onChange={e => setForm({ ...form, androidUrl: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-bg-secondary border border-white/[0.07] space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Split size={13} className="text-cyan" /> A/B Split Testing
                        </p>
                        <p className="text-[11px] text-white/40">Send a percentage of traffic to an alternate URL.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, abEnabled: !form.abEnabled })}
                        className={`w-10 h-5 rounded-full transition-colors p-0.5 ${form.abEnabled ? 'bg-purple' : 'bg-white/10'}`}
                      >
                        <div className={`w-4 h-4 bg-white rounded-full transition-transform ${form.abEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
                      </button>
                    </div>

                    {form.abEnabled && (
                      <div className="grid sm:grid-cols-3 gap-3 pt-2 border-t border-white/[0.06]">
                        <div className="sm:col-span-2 space-y-1">
                          <label className="text-[11px] font-semibold text-white/60">Variation B URL</label>
                          <input
                            className="input !py-2 !text-xs"
                            placeholder="https://variation-b.com"
                            value={form.urlB || ''}
                            onChange={e => setForm({ ...form, urlB: e.target.value })}
                          />
                        </div>
                        <div className="space-y-1">
                          <label className="text-[11px] font-semibold text-white/60">Split (%)</label>
                          <input
                            type="number"
                            min={1}
                            max={99}
                            className="input !py-2 !text-xs"
                            value={form.abSplit || 50}
                            onChange={e => setForm({ ...form, abSplit: e.target.value })}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Footer */}
            <div className="px-6 py-4 border-t border-white/[0.07] bg-bg-secondary/80 flex items-center justify-between gap-3 shrink-0">
              <button type="button" onClick={onClose} className="btn btn-secondary !py-2.5 !px-4 text-xs">
                Cancel
              </button>
              <button
                type="button"
                className={`btn btn-primary !py-2.5 !px-6 text-xs ${loading ? 'opacity-60 cursor-wait' : ''}`}
                onClick={handleCreate}
                disabled={loading}
              >
                {loading ? 'Creating...' : 'Create Short Link'} <ArrowRight size={14} />
              </button>
            </div>
          </>
        ) : (
          <div className="p-8 text-center space-y-6">
            <div className="w-14 h-14 bg-purple/15 border border-purple/30 rounded-2xl flex items-center justify-center mx-auto">
              <Check size={28} className="text-purple-light" />
            </div>
            <div className="p-4 rounded-xl bg-bg-secondary border border-white/[0.08]">
              <p className="text-purple-light font-mono font-bold text-base sm:text-lg break-all">
                https://kkoneurl.kanniyakumarione.com/{createdLink?.short_code}
              </p>
              <p className="text-xs text-white/40 mt-1.5 truncate">→ {createdLink?.original_url}</p>
            </div>
            <div className="flex gap-3">
              <button
                className="btn btn-secondary flex-1 !py-3 text-xs"
                onClick={() => {
                  navigator.clipboard.writeText(`https://kkoneurl.kanniyakumarione.com/${createdLink?.short_code}`);
                  toast('Copied!', 'success');
                }}
              >
                <Copy size={14} /> Copy Link
              </button>
              <button className="btn btn-primary flex-1 !py-3 text-xs" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CreateLinkModal;
