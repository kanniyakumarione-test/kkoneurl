import { useState, useEffect, useRef } from 'react';
import {
  X, Link2, Lock, Clock, Globe, Smartphone, Check, Eye, EyeOff,
  Sparkles, Split, ArrowRight, Copy, Plus, Trash2, Tag, Crosshair, Gauge
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import * as api from '../api';
import BrandMark from './BrandMark';

const TABS = [
  { id: 'general', label: 'General' },
  { id: 'security', label: 'Security' },
  { id: 'routing', label: 'Routing' },
  { id: 'utm', label: 'UTM & Pixels' },
];

const COUNTRIES = [
  { code: 'US', name: 'United States' },
  { code: 'IN', name: 'India' },
  { code: 'GB', name: 'United Kingdom' },
  { code: 'CA', name: 'Canada' },
  { code: 'AU', name: 'Australia' },
  { code: 'DE', name: 'Germany' },
  { code: 'FR', name: 'France' },
  { code: 'AE', name: 'UAE' },
  { code: 'SG', name: 'Singapore' },
  { code: 'JP', name: 'Japan' },
];

const PRESETS_KEY = 'kkoneurl_utm_presets';

const loadPresets = () => {
  try {
    const raw = localStorage.getItem(PRESETS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

const CreateLinkModal = ({ onClose, onAdd, onUpdate, editingLink, initialUrl }) => {
  const { profile, isAdmin } = useAuth();
  const toast = useToast();
  const isEditing = Boolean(editingLink);
  const [step, setStep] = useState(1);
  const [activeTab, setActiveTab] = useState('general');
  const [loading, setLoading] = useState(false);
  const [fetchingTitle, setFetchingTitle] = useState(false);
  const [createdLink, setCreatedLink] = useState(null);
  const [showPassword, setShowPassword] = useState(false);
  const lastFetchedUrlRef = useRef('');

  const [geoCountry, setGeoCountry] = useState('IN');
  const [geoUrl, setGeoUrl] = useState('');
  const [utmPresets, setUtmPresets] = useState(loadPresets);
  const [presetName, setPresetName] = useState('');

  const [form, setForm] = useState(() => ({
    originalUrl: editingLink?.original_url || editingLink?.originalUrl || initialUrl || '',
    customSlug: editingLink?.short_code || '',
    title: editingLink?.title || '',
    password: editingLink?.password || '',
    startsAt: editingLink?.starts_at ? String(editingLink.starts_at).slice(0, 10) : '',
    expiresAt: editingLink?.expires_at ? String(editingLink.expires_at).slice(0, 10) : '',
    maxClicks: editingLink?.max_clicks ? String(editingLink.max_clicks) : '',
    tags: Array.isArray(editingLink?.tags) ? editingLink.tags.join(', ') : '',
    iosUrl: editingLink?.device_routing?.ios || '',
    androidUrl: editingLink?.device_routing?.android || '',
    abEnabled: Boolean(editingLink?.ab_test?.enabled),
    urlB: editingLink?.ab_test?.url_b || '',
    abSplit: editingLink?.ab_test?.split || 50,
    geoRedirects: editingLink?.geo_redirects || {},
    utmSource: editingLink?.utm_params?.utm_source || '',
    utmMedium: editingLink?.utm_params?.utm_medium || '',
    utmCampaign: editingLink?.utm_params?.utm_campaign || '',
    metaPixelId: editingLink?.pixels?.metaPixelId || '',
    gaMeasurementId: editingLink?.pixels?.gaMeasurementId || '',
    ogTitle: editingLink?.og_meta?.title || '',
    ogDescription: editingLink?.og_meta?.description || '',
    ogImage: editingLink?.og_meta?.image || '',
  }));

  const isPro = profile?.plan === 'pro' || isAdmin;

  const slugSuggestions = (() => {
    if (!isPro || isEditing) return [];
    const base = (form.title || '')
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (base.length === 0) return [];
    const joined = base.slice(0, 3).join('-').slice(0, 28);
    const short = base.slice(0, 2).join('-').slice(0, 20);
    return Array.from(new Set([joined, `${short}-go`, `${short}-${new Date().getFullYear()}`])).filter(Boolean);
  })();

  // Auto-fetch page <title> when pasting a URL
  useEffect(() => {
    if (isEditing) return;
    const trimmed = form.originalUrl.trim();
    if (!/^https?:\/\/[^/\s]+\.[^/\s]+/i.test(trimmed)) return;
    if (form.title.trim() || lastFetchedUrlRef.current === trimmed) return;

    const timer = setTimeout(async () => {
      try {
        lastFetchedUrlRef.current = trimmed;
        setFetchingTitle(true);
        const { data } = await api.previewLinkTitle(trimmed);
        if (data?.title) {
          setForm(prev => (prev.title.trim() ? prev : { ...prev, title: data.title }));
        }
      } catch {
        // Ignore preview failures
      } finally {
        setFetchingTitle(false);
      }
    }, 550);

    return () => clearTimeout(timer);
  }, [form.originalUrl, form.title, isEditing]);

  const addGeoRule = () => {
    if (!isPro) return toast('Geo-targeted redirects require a Pro subscription.', 'info');
    if (!geoUrl.trim()) return toast('Enter a destination URL for this country', 'error');
    setForm(prev => ({
      ...prev,
      geoRedirects: { ...prev.geoRedirects, [geoCountry]: geoUrl.trim() }
    }));
    setGeoUrl('');
  };

  const removeGeoRule = (cc) => {
    setForm(prev => {
      const next = { ...prev.geoRedirects };
      delete next[cc];
      return { ...prev, geoRedirects: next };
    });
  };

  const saveUtmPreset = () => {
    if (!isPro) return toast('UTM presets require a Pro subscription.', 'info');
    if (!presetName.trim()) return toast('Enter a preset name', 'error');
    const next = [
      ...utmPresets.filter(p => p.name !== presetName.trim()),
      {
        name: presetName.trim(),
        utmSource: form.utmSource,
        utmMedium: form.utmMedium,
        utmCampaign: form.utmCampaign,
      }
    ];
    setUtmPresets(next);
    localStorage.setItem(PRESETS_KEY, JSON.stringify(next));
    setPresetName('');
    toast('UTM preset saved!', 'success');
  };

  const applyUtmPreset = (preset) => {
    setForm(prev => ({
      ...prev,
      utmSource: preset.utmSource || '',
      utmMedium: preset.utmMedium || '',
      utmCampaign: preset.utmCampaign || '',
    }));
    toast(`Applied "${preset.name}"`, 'success');
  };

  const handleCreate = async () => {
    if (!form.originalUrl.trim()) return toast('Destination URL is required', 'error');
    setLoading(true);

    try {
      const utm_params = {};
      if (form.utmSource.trim()) utm_params.utm_source = form.utmSource.trim();
      if (form.utmMedium.trim()) utm_params.utm_medium = form.utmMedium.trim();
      if (form.utmCampaign.trim()) utm_params.utm_campaign = form.utmCampaign.trim();

      const pixels = {};
      if (form.metaPixelId.trim()) pixels.metaPixelId = form.metaPixelId.trim();
      if (form.gaMeasurementId.trim()) pixels.gaMeasurementId = form.gaMeasurementId.trim();

      const og_meta = {};
      if (form.ogTitle.trim()) og_meta.title = form.ogTitle.trim();
      if (form.ogDescription.trim()) og_meta.description = form.ogDescription.trim();
      if (form.ogImage.trim()) og_meta.image = form.ogImage.trim();

      const payload = {
        originalUrl: form.originalUrl,
        customSlug: form.customSlug.trim(),
        title: form.title,
        password: form.password,
        startsAt: form.startsAt,
        expiresAt: form.expiresAt,
        maxClicks: form.maxClicks ? Number(form.maxClicks) : null,
        tags: form.tags,
        device_routing: {
          ios: form.iosUrl,
          android: form.androidUrl
        },
        geo_redirects: form.geoRedirects,
        ab_test: {
          enabled: form.abEnabled,
          url_b: form.urlB,
          split: Number(form.abSplit) || 50
        },
        utm_params,
        pixels,
        og_meta
      };

      if (isEditing && onUpdate) {
        await onUpdate(editingLink._id || editingLink.id, payload);
        onClose();
      } else {
        const newLink = await onAdd(payload);
        setCreatedLink(newLink);
        setStep(2);
      }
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
                {step === 1 ? (isEditing ? 'Edit Short Link' : 'Create Short Link') : 'Link Created'}
              </h2>
              <p className="text-xs text-white/45 truncate">
                {step === 1 ? (isEditing ? `Updating /${editingLink?.short_code}` : 'Shorten & configure your URL') : 'Your branded link is live'}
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
            <div className="px-4 sm:px-6 pt-2 border-b border-white/[0.06] bg-bg-secondary/40 flex gap-1 sm:gap-2 overflow-x-auto no-scrollbar shrink-0">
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
                          if (isEditing) return;
                          if (!isPro) {
                            toast('Custom slugs require a Pro subscription.', 'info');
                            return;
                          }
                          setForm({ ...form, customSlug: e.target.value.toLowerCase().replace(/\s+/g, '-') });
                        }}
                        readOnly={!isPro || isEditing}
                      />
                    </div>
                    {slugSuggestions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pt-1">
                        <span className="text-[10px] text-white/35">Suggestions:</span>
                        {slugSuggestions.map(s => (
                          <button
                            key={s}
                            type="button"
                            onClick={() => setForm(prev => ({ ...prev, customSlug: s }))}
                            className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono text-purple-light hover:border-purple/40 transition-colors"
                          >
                            /{s}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-white/70 flex items-center justify-between">
                      <span>Title <span className="text-white/30 font-normal">(optional)</span></span>
                      {fetchingTitle && <span className="text-[11px] text-purple-light animate-pulse">Fetching page title...</span>}
                    </label>
                    <input
                      className="input"
                      placeholder="Auto-fills from destination URL or type custom title"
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
                      <Clock size={13} className="text-purple-light" /> Scheduled Start Date
                    </label>
                    <input
                      className="input"
                      type="date"
                      value={form.startsAt}
                      onChange={e => setForm({ ...form, startsAt: e.target.value })}
                    />
                    <p className="text-[11px] text-white/35">Optional launch date before which the link stays inactive.</p>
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

                  <div className="sm:col-span-2 space-y-1.5 pt-2 border-t border-white/[0.06]">
                    <label className="text-xs font-semibold text-white/70 flex items-center justify-between">
                      <span className="flex items-center gap-1.5"><Gauge size={13} className="text-purple-light" /> Expire After N Clicks</span>
                      {!isPro && (
                        <span className="badge bg-purple/10 border border-purple/25 text-purple-light text-[10px]">
                          <Sparkles size={10} /> Pro
                        </span>
                      )}
                    </label>
                    <input
                      className="input"
                      type="number"
                      min={1}
                      placeholder={isPro ? 'e.g. 500 (leave blank for unlimited)' : 'Pro Feature'}
                      value={form.maxClicks}
                      onChange={e => {
                        if (!isPro) {
                          toast('Max click expiration requires a Pro subscription.', 'info');
                          return;
                        }
                        setForm({ ...form, maxClicks: e.target.value });
                      }}
                      readOnly={!isPro}
                    />
                    <p className="text-[11px] text-white/35">Automatically disable promotional links once they hit this click cap.</p>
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

                  {/* Geo-Targeted Redirects (Pro) */}
                  <div className="p-4 rounded-xl bg-bg-secondary border border-white/[0.07] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Globe size={13} className="text-purple-light" /> Geo-Targeted Redirects
                        </p>
                        <p className="text-[11px] text-white/40">Route visitors to country-specific URLs.</p>
                      </div>
                      {!isPro && (
                        <span className="badge bg-purple/10 border border-purple/25 text-purple-light text-[10px]">
                          <Sparkles size={10} /> Pro
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                      <select
                        className="input sm:w-40 !py-2 !text-xs"
                        value={geoCountry}
                        onChange={e => setGeoCountry(e.target.value)}
                        disabled={!isPro}
                      >
                        {COUNTRIES.map(c => (
                          <option key={c.code} value={c.code} className="bg-bg-card text-white">{c.code} — {c.name}</option>
                        ))}
                      </select>
                      <input
                        className="input flex-1 !py-2 !text-xs"
                        placeholder="https://country-url.com"
                        value={geoUrl}
                        onChange={e => setGeoUrl(e.target.value)}
                        disabled={!isPro}
                      />
                      <button
                        type="button"
                        onClick={addGeoRule}
                        className="btn btn-secondary !py-2 !px-3.5 text-xs shrink-0"
                      >
                        <Plus size={14} /> Add
                      </button>
                    </div>

                    {Object.entries(form.geoRedirects).length > 0 && (
                      <div className="space-y-1.5 pt-1">
                        {Object.entries(form.geoRedirects).map(([cc, target]) => (
                          <div key={cc} className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-white/[0.03] border border-white/[0.06] text-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="font-mono font-bold text-purple-light">{cc}</span>
                              <span className="text-white/55 truncate">{target}</span>
                            </div>
                            <button type="button" onClick={() => removeGeoRule(cc)} className="text-white/30 hover:text-pink">
                              <Trash2 size={13} />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* A/B Split Testing (Pro) */}
                  <div className="p-4 rounded-xl bg-bg-secondary border border-white/[0.07] space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Split size={13} className="text-cyan" /> A/B Split Testing
                          {!isPro && (
                            <span className="badge bg-purple/10 border border-purple/25 text-purple-light text-[10px] ml-1">
                              <Sparkles size={9} /> Pro
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-white/40">Send a percentage of traffic to an alternate URL.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (!isPro) {
                            toast('A/B split testing requires a Pro subscription.', 'info');
                            return;
                          }
                          setForm({ ...form, abEnabled: !form.abEnabled });
                        }}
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

              {activeTab === 'utm' && (
                <div className="space-y-5">
                  {/* UTM Builder */}
                  <div className="p-4 rounded-xl bg-bg-secondary border border-white/[0.07] space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-white flex items-center gap-1.5">
                        <Tag size={13} className="text-purple-light" /> UTM Campaign Builder
                      </p>
                      {!isPro && (
                        <span className="badge bg-purple/10 border border-purple/25 text-purple-light text-[10px]">
                          <Sparkles size={10} /> Pro
                        </span>
                      )}
                    </div>

                    {utmPresets.length > 0 && isPro && (
                      <div className="flex flex-wrap gap-1.5">
                        {utmPresets.map(p => (
                          <button
                            key={p.name}
                            type="button"
                            onClick={() => applyUtmPreset(p)}
                            className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[11px] text-white/75 hover:text-white hover:border-purple/40 transition-colors"
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="grid sm:grid-cols-3 gap-3">
                      <input
                        className="input !py-2 !text-xs"
                        placeholder="utm_source (e.g. twitter)"
                        value={form.utmSource}
                        onChange={e => setForm({ ...form, utmSource: e.target.value })}
                        disabled={!isPro}
                      />
                      <input
                        className="input !py-2 !text-xs"
                        placeholder="utm_medium (e.g. social)"
                        value={form.utmMedium}
                        onChange={e => setForm({ ...form, utmMedium: e.target.value })}
                        disabled={!isPro}
                      />
                      <input
                        className="input !py-2 !text-xs"
                        placeholder="utm_campaign (e.g. launch)"
                        value={form.utmCampaign}
                        onChange={e => setForm({ ...form, utmCampaign: e.target.value })}
                        disabled={!isPro}
                      />
                    </div>

                    {isPro && (
                      <div className="flex gap-2 pt-1">
                        <input
                          className="input flex-1 !py-1.5 !text-xs"
                          placeholder="Save as preset name..."
                          value={presetName}
                          onChange={e => setPresetName(e.target.value)}
                        />
                        <button type="button" onClick={saveUtmPreset} className="btn btn-secondary !py-1.5 !px-3 text-xs">
                          Save Preset
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Retargeting Pixels */}
                  <div className="p-4 rounded-xl bg-bg-secondary border border-white/[0.07] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Crosshair size={13} className="text-cyan" /> Retargeting Pixels
                        </p>
                        <p className="text-[11px] text-white/40">Fire Meta Pixel or Google Tag before redirecting.</p>
                      </div>
                      {!isPro && (
                        <span className="badge bg-purple/10 border border-purple/25 text-purple-light text-[10px]">
                          <Sparkles size={10} /> Pro
                        </span>
                      )}
                    </div>

                    <div className="grid sm:grid-cols-2 gap-3">
                      <input
                        className="input !py-2 !text-xs font-mono"
                        placeholder="Meta Pixel ID (digits)"
                        value={form.metaPixelId}
                        onChange={e => setForm({ ...form, metaPixelId: e.target.value })}
                        disabled={!isPro}
                      />
                      <input
                        className="input !py-2 !text-xs font-mono"
                        placeholder="Google Tag ID (G-XXXXXXXX)"
                        value={form.gaMeasurementId}
                        onChange={e => setForm({ ...form, gaMeasurementId: e.target.value })}
                        disabled={!isPro}
                      />
                    </div>
                  </div>

                  {/* Custom Social Preview Card (OG Override) */}
                  <div className="p-4 rounded-xl bg-bg-secondary border border-white/[0.07] space-y-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-bold text-white">Custom Social Preview (OG Card)</p>
                        <p className="text-[11px] text-white/40">Override title, description, and image when shared on WhatsApp/X.</p>
                      </div>
                      {!isPro && (
                        <span className="badge bg-purple/10 border border-purple/25 text-purple-light text-[10px]">
                          <Sparkles size={10} /> Pro
                        </span>
                      )}
                    </div>
                    <div className="space-y-2.5">
                      <input
                        className="input !py-2 !text-xs"
                        placeholder="Custom OG Title"
                        value={form.ogTitle}
                        onChange={e => setForm({ ...form, ogTitle: e.target.value })}
                        disabled={!isPro}
                      />
                      <input
                        className="input !py-2 !text-xs"
                        placeholder="Custom OG Description"
                        value={form.ogDescription}
                        onChange={e => setForm({ ...form, ogDescription: e.target.value })}
                        disabled={!isPro}
                      />
                      <input
                        className="input !py-2 !text-xs"
                        placeholder="Custom OG Image URL (https://...)"
                        value={form.ogImage}
                        onChange={e => setForm({ ...form, ogImage: e.target.value })}
                        disabled={!isPro}
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Footer */}
            <div className="px-5 sm:px-6 py-4 border-t border-white/[0.07] bg-bg-secondary/80 flex items-center justify-between gap-3 shrink-0">
              <button type="button" onClick={onClose} className="btn btn-secondary !py-2.5 !px-4 text-xs">
                Cancel
              </button>
              <button
                type="button"
                className={`btn btn-primary !py-2.5 !px-6 text-xs ${loading ? 'opacity-60 cursor-wait' : ''}`}
                onClick={handleCreate}
                disabled={loading}
              >
                {loading ? (isEditing ? 'Saving...' : 'Creating...') : (isEditing ? 'Save Changes' : 'Create Short Link')} <ArrowRight size={14} />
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
