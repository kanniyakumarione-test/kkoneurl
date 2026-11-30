import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight, Link2, BarChart3, QrCode, Globe,
  Smartphone, ChevronRight, Activity, Shield,
  ChevronDown, Globe2, Lock, Sparkles, CheckCircle2, ArrowUpRight,
  Terminal, Copy, Check, Users, Megaphone, Code2, ShoppingBag,
  Layers, Crown, Star, Split
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import BrandMark from '../components/BrandMark';

const FEATURES = [
  {
    icon: <Link2 size={19} strokeWidth={1.75} />,
    accent: 'text-purple-light bg-purple/10 border-purple/20',
    title: 'Custom Branded Slugs & Smart Suggestions',
    desc: 'Replace messy query strings with clean, memorable short links, instant title-based slug suggestions, and custom social preview cards (OG title, description & image).',
    span: 'md:col-span-4'
  },
  {
    icon: <BarChart3 size={19} strokeWidth={1.75} />,
    accent: 'text-cyan bg-cyan/10 border-cyan/20',
    title: 'Real-Time Telemetry & Health Checks',
    desc: 'Track clicks, unique visitors, browsers, and countries in real time—plus 1-click destination health checks to catch dead URLs.',
    span: 'md:col-span-2'
  },
  {
    icon: <QrCode size={19} strokeWidth={1.75} />,
    accent: 'text-green bg-green/10 border-green/20',
    title: 'Dynamic QR Studio',
    desc: 'Generate crisp, high-contrast QR codes in custom palettes ready for print, packaging, or screens.',
    span: 'md:col-span-2'
  },
  {
    icon: <Globe size={19} strokeWidth={1.75} />,
    accent: 'text-orange bg-orange/10 border-orange/20',
    title: 'Geo, A/B & Pixel Routing',
    desc: 'Route visitors by country, split-test landing pages, append UTM tags, and fire Meta/Google retargeting pixels.',
    span: 'md:col-span-2'
  },
  {
    icon: <Smartphone size={19} strokeWidth={1.75} />,
    accent: 'text-pink bg-pink/10 border-pink/20',
    title: 'OS Deep Links & Bio Pages',
    desc: 'Send iOS/Android users to app stores or publish a custom @username bio page with embeds, button click counts, and newsletter capture.',
    span: 'md:col-span-2'
  },
  {
    icon: <Shield size={19} strokeWidth={1.75} />,
    accent: 'text-purple-light bg-purple/10 border-purple/20',
    title: 'Team Workspaces, CSV Batch, Scheduled Launches & Bookmarklet',
    desc: 'Collaborate in shared team spaces, import CSVs to batch-shorten URLs, lock links with passwords, schedule future launches or expiry dates, and shorten any page via our 1-click browser bookmarklet.',
    span: 'md:col-span-6'
  },
];

const SPOTLIGHTS = [
  {
    id: 'analytics',
    label: 'Live Analytics',
    icon: <BarChart3 size={15} />,
    title: 'Every click, decoded in real time.',
    desc: 'Understand exactly who clicks your links, where they are located, and which devices or browsers convert best—without third-party trackers.',
    bullets: ['Unique vs. total click deduplication', '30-day rolling daily traffic charts', 'Country, device, and browser breakdowns'],
    badge: '99.9% Telemetry Accuracy',
    rows: [
      { name: 'United States', val: '42,180', pct: '78%', color: 'bg-purple' },
      { name: 'India', val: '31,420', pct: '58%', color: 'bg-cyan' },
      { name: 'United Kingdom', val: '18,910', pct: '36%', color: 'bg-orange' },
    ]
  },
  {
    id: 'routing',
    label: 'Smart Routing',
    icon: <Split size={15} />,
    title: 'Send every visitor to the right destination.',
    desc: 'Run effortless 50/50 A/B split tests or route mobile traffic directly to the App Store and Google Play from a single universal short link.',
    bullets: ['iOS & Android deep-link routing', 'Configurable A/B traffic split percentage', 'Password-protected & expiring links'],
    badge: 'Edge Redirect <35ms',
    rows: [
      { name: 'Variant A (Control)', val: '50% Split', pct: '50%', color: 'bg-purple' },
      { name: 'Variant B (New Hero)', val: '50% Split', pct: '50%', color: 'bg-cyan' },
      { name: 'iOS App Store Rule', val: 'Active', pct: '100%', color: 'bg-green' },
    ]
  },
  {
    id: 'qr',
    label: 'QR & Bio Studio',
    icon: <QrCode size={15} />,
    title: 'Bridge print, social bios, and web.',
    desc: 'Design custom-colored QR codes up to 512px PNG and publish a personalized @username bio page with YouTube & Spotify embeds.',
    bullets: ['Custom foreground & background QR palettes', '6+ luxury bio themes + custom gradients', 'Social icons & rich media embeds'],
    badge: 'Instant PNG Export',
    rows: [
      { name: 'QR Scans (Print)', val: '14,820', pct: '72%', color: 'bg-purple' },
      { name: 'Bio Page Views', val: '28,340', pct: '86%', color: 'bg-cyan' },
      { name: 'Social Click-Through', val: '64.2%', pct: '64%', color: 'bg-green' },
    ]
  },
];

const USE_CASES = [
  {
    icon: <Users size={18} className="text-purple-light" />,
    title: 'Creators & Influencers',
    desc: 'Replace clunky link trees with a fast, custom-themed @username bio page featuring YouTube & Spotify embeds.'
  },
  {
    icon: <Megaphone size={18} className="text-cyan" />,
    title: 'Growth & Marketing Teams',
    desc: 'Organize campaign URLs in bundles, run A/B split tests, and track conversion velocity across channels.'
  },
  {
    icon: <Code2 size={18} className="text-green" />,
    title: 'SaaS & Developers',
    desc: 'Generate short links programmatically with a single REST API call and x-api-key authentication.'
  },
  {
    icon: <ShoppingBag size={18} className="text-orange" />,
    title: 'E-Commerce & Events',
    desc: 'Print branded QR codes for packaging, flyers, and tickets with live scan analytics and OS routing.'
  },
];

const STEPS = [
  { num: '01', title: 'Drop your URL', desc: 'Paste any long destination link into the command bar—or shorten up to 10 links at once in batch mode.' },
  { num: '02', title: 'Configure smart rules', desc: 'Attach a custom slug, password gate, expiration timer, or iOS/Android/A-B routing.' },
  { num: '03', title: 'Measure every click', desc: 'Watch live telemetry roll in with device, browser, and country breakdowns in your dashboard.' }
];

const TESTIMONIALS = [
  {
    quote: 'We switched our entire product launch stack to KKOneURL. Custom slugs and A/B routing doubled our campaign visibility.',
    name: 'Aarav Mehta',
    role: 'Head of Growth, NovaStack'
  },
  {
    quote: 'The QR Studio and Bio Page builder replaced three separate subscriptions for our creator agency. Cleanest UI in the space.',
    name: 'Elena Rostova',
    role: 'Founder, Pulse Talent'
  },
  {
    quote: 'Integrating the REST API took five minutes. Having password gates and instant click telemetry out of the box is huge.',
    name: 'Marcus Chen',
    role: 'Staff Engineer, OrbitPay'
  }
];

const FAQS = [
  { q: 'Is KKOneURL free to use?', a: 'Yes. Our Free plan includes up to 100 standard short links, QR code generation, bio pages, and core analytics. You can also earn bonus links via referrals or upgrade to Pro anytime.' },
  { q: 'How fast are redirects?', a: 'Redirects execute directly on our backend with minimal overhead, routing visitors to their destination in milliseconds while recording telemetry.' },
  { q: 'Can I customize my short links?', a: 'Pro members can set custom back-half slugs (e.g. /launch), organize links into bundles, use A/B split testing, and customize rich media embeds on their @username bio page.' },
  { q: 'Do my links expire?', a: 'Links never expire unless you explicitly set an expiration date or pause/delete them from your dashboard.' },
  { q: 'Does KKOneURL provide a developer API?', a: 'Yes! Pro users can generate an API key in Settings and call POST /api/links/api/v1/shorten with the x-api-key header.' },
  { q: 'Can I protect private links with a password?', a: 'Yes. Every link supports an optional password gate so only visitors with the passphrase can proceed to the destination.' }
];

const Landing = () => {
  const [url, setUrl] = useState('');
  const [activeSpotlight, setActiveSpotlight] = useState(0);
  const [billingRegion, setBillingRegion] = useState('global');
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [activeFaq, setActiveFaq] = useState(0);
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleShorten = () => {
    if (!url.trim()) return;
    if (!user) {
      navigate('/login', { state: { pendingUrl: url } });
    } else {
      navigate('/links', { state: { pendingUrl: url } });
    }
  };

  const curlSnippet = `curl -X POST https://kkoneurl.kanniyakumarione.com/api/links/api/v1/shorten \\
  -H "x-api-key: kk_live_9f8a7b6c5d4e3f2a" \\
  -H "Content-Type: application/json" \\
  -d '{
    "originalUrl": "https://yourproduct.com/launch?ref=spring",
    "customSlug": "spring-launch",
    "title": "Spring Launch Campaign"
  }'`;

  const handleCopyCurl = () => {
    navigator.clipboard.writeText(curlSnippet);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const spotlight = SPOTLIGHTS[activeSpotlight];

  return (
    <div className="min-h-screen bg-bg-primary text-[#f4f4f6] overflow-x-hidden relative">
      <Helmet>
        <title>KKOneURL | URL Shortener, Custom Links, QR Studio &amp; Link Analytics</title>
        <meta name="description" content="Shorten, brand, and track every link with KKOneURL. Custom slugs, dynamic QR codes, bio pages with newsletter capture, A/B &amp; geo routing, scheduled launches, team workspaces, and REST API." />
        <meta name="keywords" content="url shortener, link analytics, branded links, qr code generator, link in bio, a/b testing, geo routing, team workspaces, developer api" />
        <link rel="canonical" href="https://kkoneurl.kanniyakumarione.com/" />
        <meta property="og:title" content="KKOneURL | URL Shortener, Custom Links, QR Studio &amp; Link Analytics" />
        <meta property="og:description" content="Transform long URLs into fast, trackable, branded links with QR codes, bio pages, A/B routing, and real-time analytics." />
        <meta property="og:url" content="https://kkoneurl.kanniyakumarione.com/" />
        <meta property="og:image" content="https://kkoneurl.kanniyakumarione.com/og-image.png" />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      {/* Ambient Backdrop */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[960px] h-[520px] bg-purple/[0.09] blur-[140px] rounded-full" />
        <div className="absolute top-[45%] -right-40 w-[600px] h-[450px] bg-cyan/[0.05] blur-[140px] rounded-full" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.035)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_82%)]" />
      </div>

      {/* Floating Glass Navbar */}
      <header className="fixed top-3 left-4 right-4 z-50">
        <div className="max-w-[1380px] mx-auto h-14 px-4 sm:px-6 rounded-2xl bg-bg-secondary/80 backdrop-blur-2xl border border-white/[0.08] shadow-[0_12px_40px_rgba(0,0,0,0.45)] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <BrandMark size={32} className="group-hover:brightness-110 transition-all" />
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              kkone<span className="text-purple-light">url</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold text-white/55">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#use-cases" className="hover:text-white transition-colors">Use Cases</a>
            <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
            <Link to="/api-docs" className="hover:text-white transition-colors">API Docs</Link>
          </nav>

          <div className="flex items-center gap-2.5">
            {!user && (
              <Link to="/login" className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold text-white/60 hover:text-white transition-colors">
                Sign in
              </Link>
            )}
            <button
              onClick={() => navigate(user ? '/dashboard' : '/login')}
              className="btn btn-primary !py-2 !px-4 !text-xs !rounded-xl"
            >
              {user ? 'Open Dashboard' : 'Get Started'}
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="pt-28 sm:pt-32 pb-16 px-4 sm:px-10 lg:px-12 max-w-[1380px] mx-auto">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-10 items-center">
            <div className="lg:col-span-7 min-w-0 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-white/75 mb-7">
                <span className="w-2 h-2 rounded-full bg-purple animate-pulse" />
                <span>Next-gen link infrastructure</span>
                <span className="text-white/25">•</span>
                <span className="text-purple-light font-semibold">v2.0 Platform</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-[62px] font-extrabold tracking-[-0.035em] leading-[1.04] mb-6 text-white">
                Shorten links with <br className="hidden sm:block" />
                <span className="gradient-text">surgical precision.</span>
              </h1>

              <p className="text-base sm:text-lg text-white/55 max-w-xl mx-auto lg:mx-0 mb-8 leading-relaxed">
                Turn messy URLs into clean, branded links with real-time click telemetry, dynamic QR codes, password gates, A/B testing, and custom bio pages.
              </p>

              {/* Command Bar Shortener */}
              <div className="max-w-xl mx-auto lg:mx-0">
                <div className="p-1.5 rounded-2xl bg-bg-card/90 border border-white/[0.1] focus-within:border-purple/60 focus-within:ring-4 focus-within:ring-purple/10 shadow-[0_16px_50px_rgba(0,0,0,0.5)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2 transition-all">
                  <div className="flex items-center gap-3 px-3.5 flex-1">
                    <Link2 size={18} className="text-white/30 shrink-0" />
                    <input
                      className="bg-transparent border-none outline-none text-white w-full text-sm sm:text-base placeholder:text-white/25 py-2.5"
                      placeholder="Paste a long URL to shorten..."
                      value={url}
                      onChange={(e) => setUrl(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleShorten()}
                    />
                  </div>
                  <button
                    onClick={handleShorten}
                    className="btn btn-primary !py-3 !px-6 !rounded-xl text-sm shrink-0"
                  >
                    Shorten URL <ArrowRight size={16} />
                  </button>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-white/45">
                  <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-purple-light" /> 100 free links</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-purple-light" /> Instant QR codes</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-purple-light" /> REST API & Bio Pages</span>
                </div>
              </div>
            </div>

            {/* Right: Crisp Bento Telemetry Card */}
            <div className="lg:col-span-5 min-w-0">
              <div className="rounded-2xl bg-bg-card/95 border border-white/[0.08] p-5 sm:p-6 shadow-[0_24px_70px_rgba(0,0,0,0.6)] relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple/50 to-transparent" />

                <div className="flex items-center justify-between gap-2 mb-6">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-purple/10 border border-purple/20 flex items-center justify-center text-purple-light shrink-0">
                      <Activity size={18} strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-white truncate">Live Link Telemetry</p>
                      <p className="text-[11px] font-mono text-white/40 truncate">kkoneurl.kanniyakumarione.com/launch</p>
                    </div>
                  </div>
                  <span className="badge bg-purple/10 text-purple-light border border-purple/20 text-[11px] shrink-0">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-light animate-pulse" /> Live
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 mb-6">
                  {[
                    { label: 'Total Clicks', val: '128.4K' },
                    { label: 'Unique', val: '94.1K' },
                    { label: 'Conversion', val: '14.2%' },
                  ].map((m) => (
                    <div key={m.label} className="p-3 rounded-xl bg-white/[0.025] border border-white/[0.05]">
                      <p className="text-lg font-extrabold text-white tracking-tight">{m.val}</p>
                      <p className="text-[10px] text-white/40 font-medium mt-0.5">{m.label}</p>
                    </div>
                  ))}
                </div>

                <div className="space-y-3.5 mb-6">
                  {[
                    { label: 'Desktop / Chrome', pct: '64%', color: 'bg-purple' },
                    { label: 'iOS / Safari', pct: '26%', color: 'bg-cyan' },
                    { label: 'Android / Mobile', pct: '10%', color: 'bg-orange' },
                  ].map((row) => (
                    <div key={row.label}>
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-white/60 font-medium">{row.label}</span>
                        <span className="font-mono text-white/80">{row.pct}</span>
                      </div>
                      <div className="h-1.5 w-full bg-white/[0.05] rounded-full overflow-hidden">
                        <div className={`h-full ${row.color} rounded-full`} style={{ width: row.pct }} />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.06] flex items-center justify-between">
                  <div className="flex items-center gap-2.5 text-xs text-white/60">
                    <Lock size={14} className="text-purple-light" />
                    <span>Password Gate & Geo-Routing enabled</span>
                  </div>
                  <ArrowUpRight size={14} className="text-white/30" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Metrics & Social Proof Bar */}
        <section className="border-y border-white/[0.06] bg-white/[0.015]">
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { val: '12M+', label: 'Links Shortened' },
              { val: '450M+', label: 'Clicks Tracked' },
              { val: '99.98%', label: 'Edge Uptime' },
              { val: '<35ms', label: 'Median Redirect' },
            ].map((stat) => (
              <div key={stat.label} className="text-center md:text-left">
                <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{stat.val}</p>
                <p className="text-xs text-white/45 font-medium mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Interactive Feature Spotlight */}
        <section className="py-20 px-6 sm:px-10 lg:px-12 max-w-[1380px] mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-light mb-3">Platform Tour</p>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">
              Built for speed, clarity, and control.
            </h2>
            <p className="text-sm sm:text-base text-white/50">
              Explore how KKOneURL brings analytics, routing, QR generation, and bio pages into one unified workspace.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-8">
            {SPOTLIGHTS.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => setActiveSpotlight(idx)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  activeSpotlight === idx
                    ? 'bg-purple/15 text-purple-light border-purple/35'
                    : 'bg-bg-card/60 text-white/50 border-white/[0.07] hover:text-white'
                }`}
              >
                {item.icon} {item.label}
              </button>
            ))}
          </div>

          <div className="rounded-3xl bg-bg-card/90 border border-white/[0.08] p-7 sm:p-10 grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="badge bg-white/[0.05] border border-white/[0.08] text-white/75 text-[11px]">
                {spotlight.badge}
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight">{spotlight.title}</h3>
              <p className="text-sm sm:text-base text-white/55 leading-relaxed">{spotlight.desc}</p>
              <ul className="space-y-2.5 pt-2">
                {spotlight.bullets.map((b) => (
                  <li key={b} className="flex items-center gap-2.5 text-sm text-white/75">
                    <CheckCircle2 size={15} className="text-purple-light shrink-0" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-6 rounded-2xl bg-bg-secondary border border-white/[0.07] p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <span className="text-xs font-bold text-white/70">{spotlight.label} Preview</span>
                <span className="text-[11px] font-mono text-purple-light">Live Sync</span>
              </div>
              {spotlight.rows.map((r) => (
                <div key={r.name} className="p-3.5 rounded-xl bg-white/[0.025] border border-white/[0.05]">
                  <div className="flex justify-between text-xs mb-2">
                    <span className="font-semibold text-white">{r.name}</span>
                    <span className="font-mono text-white/60">{r.val}</span>
                  </div>
                  <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                    <div className={`h-full ${r.color} rounded-full`} style={{ width: r.pct }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Bento Features Grid */}
        <section id="features" className="py-20 px-6 sm:px-10 lg:px-12 max-w-[1380px] mx-auto">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-light mb-3 flex items-center gap-2">
              <Sparkles size={13} /> Capabilities
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
              Everything you need to own your links.
            </h2>
            <p className="text-white/50 text-base">
              Built as a cohesive workspace—from custom slugs and QR design to developer APIs and link-in-bio pages.
            </p>
          </div>

          <div className="grid md:grid-cols-6 gap-4">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className={`${f.span} group rounded-2xl bg-bg-card/80 border border-white/[0.07] p-7 hover:border-white/[0.16] hover:bg-bg-card transition-all duration-300`}
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-5 ${f.accent}`}>
                  {f.icon}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-white/50 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Use Cases */}
        <section id="use-cases" className="py-20 border-y border-white/[0.06] bg-bg-secondary/40">
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12">
            <div className="max-w-2xl mb-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan mb-3">Use Cases</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-3">Designed for every team and creator</h2>
              <p className="text-sm sm:text-base text-white/50">Whether you share 10 links a month or automate 10,000 via API, KKOneURL scales cleanly.</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {USE_CASES.map((u) => (
                <div key={u.title} className="rounded-2xl bg-bg-card/80 border border-white/[0.07] p-6 hover:border-white/[0.16] transition-all">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mb-5">
                    {u.icon}
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{u.title}</h3>
                  <p className="text-xs sm:text-sm text-white/50 leading-relaxed">{u.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Developer API Showcase */}
        <section className="py-20 px-4 sm:px-10 lg:px-12 max-w-[1380px] mx-auto">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 min-w-0 space-y-5">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-light flex items-center gap-2">
                <Terminal size={14} /> Developer First
              </p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                Automate link creation in one API call.
              </h2>
              <p className="text-sm sm:text-base text-white/50 leading-relaxed">
                Generate your personal <code className="font-mono text-purple-light">x-api-key</code> from Settings and integrate KKOneURL directly into your backend, CI/CD, or marketing pipelines.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link to="/api-docs" className="btn btn-secondary !py-2.5 !px-5 text-xs">
                  Read API Docs <ArrowUpRight size={14} />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 min-w-0 w-full rounded-2xl bg-[#0c0c10] border border-white/[0.09] overflow-hidden shadow-2xl">
              <div className="px-4 py-3 border-b border-white/[0.07] bg-white/[0.02] flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-pink/60" />
                  <span className="w-2.5 h-2.5 rounded-full bg-orange/60" />
                  <span className="w-2.5 h-2.5 rounded-full bg-green/60" />
                  <span className="ml-2 text-[11px] font-mono text-white/40">POST /api/links/api/v1/shorten</span>
                </div>
                <button
                  onClick={handleCopyCurl}
                  className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/50 hover:text-white transition-colors"
                >
                  {copiedCurl ? <Check size={13} className="text-purple-light" /> : <Copy size={13} />}
                  {copiedCurl ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="p-5 text-xs font-mono text-white/80 overflow-x-auto leading-relaxed">
                {curlSnippet}
              </pre>
            </div>
          </div>
        </section>

        {/* Workflow */}
        <section id="workflow" className="py-20 border-y border-white/[0.06] bg-bg-secondary/40">
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12">
            <div className="text-center max-w-xl mx-auto mb-14">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan mb-3">Workflow</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Three steps from URL to insight</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {STEPS.map((s) => (
                <div key={s.num} className="rounded-2xl bg-bg-card/80 border border-white/[0.07] p-7">
                  <span className="inline-block font-mono text-xs font-bold text-purple-light bg-purple/10 border border-purple/20 px-2.5 py-1 rounded-lg mb-5">
                    STEP {s.num}
                  </span>
                  <h3 className="text-xl font-bold text-white mb-2.5">{s.title}</h3>
                  <p className="text-sm text-white/50 leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="py-20 px-6 sm:px-10 lg:px-12 max-w-[1380px] mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-light mb-3">Pricing</p>
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4">Simple, transparent plans.</h2>
            <p className="text-sm sm:text-base text-white/50 mb-6">Start free forever, or unlock unlimited power with Pro.</p>

            <div className="inline-flex p-1 bg-bg-card border border-white/[0.08] rounded-xl">
              <button
                onClick={() => setBillingRegion('global')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${billingRegion === 'global' ? 'bg-white/[0.1] text-white' : 'text-white/45 hover:text-white'}`}
              >
                Global (USD)
              </button>
              <button
                onClick={() => setBillingRegion('india')}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold transition-all ${billingRegion === 'india' ? 'bg-white/[0.1] text-white' : 'text-white/45 hover:text-white'}`}
              >
                India (INR)
              </button>
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Free Plan */}
            <div className="rounded-3xl bg-bg-card/80 border border-white/[0.08] p-8 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-white/75 flex items-center gap-2"><Layers size={16} /> Starter Free</span>
                  <span className="badge bg-white/[0.05] text-white/50 text-[11px]">Forever free</span>
                </div>
                <div className="flex items-baseline gap-1.5 mb-6">
                  <span className="text-4xl font-extrabold text-white">{billingRegion === 'india' ? '₹0' : '$0'}</span>
                  <span className="text-xs text-white/40">/ month</span>
                </div>
                <ul className="space-y-3 text-sm text-white/65 mb-8">
                  {['Up to 100 short links', 'Standard QR code generator', 'Public @username bio page', '7-day & 30-day click analytics', 'Referral bonus link rewards'].map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="text-white/40 shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => navigate(user ? '/dashboard' : '/login')}
                className="btn btn-secondary w-full !py-3 !rounded-xl"
              >
                {user ? 'Go to Dashboard' : 'Start for Free'}
              </button>
            </div>

            {/* Pro Plan */}
            <div className="rounded-3xl bg-gradient-to-br from-bg-card via-bg-secondary to-bg-card border border-purple/35 p-8 flex flex-col justify-between relative overflow-hidden shadow-[0_20px_60px_rgba(16,185,129,0.1)]">
              <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple-light to-transparent" />
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-purple-light flex items-center gap-2"><Crown size={16} /> Pro Unlimited</span>
                  <span className="badge bg-purple/15 text-purple-light border border-purple/25 text-[11px]">Most Popular</span>
                </div>
                <div className="flex items-baseline gap-1.5 mb-6">
                  <span className="text-4xl font-extrabold text-white">{billingRegion === 'india' ? '₹399' : '$5'}</span>
                  <span className="text-xs text-white/40">/ month</span>
                </div>
                <ul className="space-y-3 text-sm text-white/80 mb-8">
                  {['Unlimited short links & custom slugs', 'Deep Geo, Device & Browser analytics', 'A/B testing & OS device routing', 'Premium Bio themes + YouTube/Spotify embeds', 'Developer REST API key access'].map((f) => (
                    <li key={f} className="flex items-center gap-2.5">
                      <CheckCircle2 size={15} className="text-purple-light shrink-0" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <button
                onClick={() => navigate(user ? '/upgrade' : '/login')}
                className="btn btn-primary w-full !py-3 !rounded-xl"
              >
                Upgrade to Pro <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20 border-y border-white/[0.06] bg-bg-secondary/30">
          <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12">
            <div className="text-center mb-12">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan mb-3">Testimonials</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Trusted by builders & growth teams</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {TESTIMONIALS.map((t) => (
                <div key={t.name} className="rounded-2xl bg-bg-card/80 border border-white/[0.07] p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex gap-1 text-orange mb-4">
                      {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={13} fill="currentColor" />)}
                    </div>
                    <p className="text-sm text-white/75 leading-relaxed mb-6">"{t.quote}"</p>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{t.name}</p>
                    <p className="text-xs text-white/40">{t.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="py-24 px-6 max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-light mb-3">FAQ</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Frequently asked questions</h2>
          </div>

          <div className="space-y-3">
            {FAQS.map((faq, i) => {
              const isOpen = activeFaq === i;
              return (
                <div
                  key={faq.q}
                  onClick={() => setActiveFaq(isOpen ? -1 : i)}
                  className={`rounded-2xl border p-5 cursor-pointer transition-all ${isOpen ? 'bg-bg-card border-purple/30' : 'bg-bg-card/40 border-white/[0.07] hover:border-white/[0.15]'}`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-sm sm:text-base font-bold text-white">{faq.q}</h3>
                    <ChevronDown size={18} className={`text-white/40 shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180 text-purple-light' : ''}`} />
                  </div>
                  {isOpen && (
                    <p className="mt-3 text-sm text-white/55 leading-relaxed">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-16 px-6 sm:px-10 lg:px-12 max-w-[1380px] mx-auto">
          <div className="rounded-3xl bg-gradient-to-br from-bg-card via-bg-secondary to-bg-card border border-white/[0.09] p-10 sm:p-16 text-center relative overflow-hidden">
            <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[500px] h-[250px] bg-purple/15 blur-[100px] rounded-full pointer-events-none" />
            <h2 className="text-3xl sm:text-5xl font-extrabold text-white mb-4 relative z-10">
              Ready to upgrade your links?
            </h2>
            <p className="text-white/55 max-w-lg mx-auto mb-8 text-sm sm:text-base relative z-10">
              Launch your workspace in seconds with Google sign-in. No credit card required.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 relative z-10">
              <button
                onClick={() => navigate(user ? '/dashboard' : '/login')}
                className="btn btn-primary !py-3.5 !px-8 w-full sm:w-auto"
              >
                {user ? 'Open Dashboard' : 'Start for Free'} <ArrowRight size={16} />
              </button>
              <Link to="/api-docs" className="btn btn-secondary !py-3.5 !px-7 w-full sm:w-auto">
                Explore API Docs
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative border-t border-white/[0.07] bg-bg-secondary/70 pt-16 pb-10 px-6 sm:px-10 lg:px-12 overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple/40 to-transparent" />

        <div className="max-w-[1380px] mx-auto relative z-10">
          <div className="grid grid-cols-2 md:grid-cols-6 gap-8 lg:gap-12 mb-14">
            {/* Brand Column */}
            <div className="col-span-2 space-y-4">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <BrandMark size={32} />
                <span className="font-display text-lg font-extrabold text-white tracking-tight">
                  kkone<span className="text-purple-light">url</span>
                </span>
              </Link>
              <p className="text-sm text-white/45 max-w-xs leading-relaxed">
                Precision link infrastructure, QR studio, and real-time analytics for modern teams and creators.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple/10 border border-purple/20 text-[11px] font-semibold text-purple-light">
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-light animate-pulse" />
                  All systems operational
                </span>
              </div>
            </div>

            {/* Product */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/40 mb-4">Product</h4>
              <ul className="space-y-2.5 text-sm text-white/60">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#use-cases" className="hover:text-white transition-colors">Use Cases</a></li>
                <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>

            {/* Capabilities */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/40 mb-4">Capabilities</h4>
              <ul className="space-y-2.5 text-sm text-white/60">
                <li><Link to="/qr" className="hover:text-white transition-colors">QR Studio</Link></li>
                <li><Link to="/bio" className="hover:text-white transition-colors">Bio Pages</Link></li>
                <li><Link to="/analytics" className="hover:text-white transition-colors">Analytics</Link></li>
                <li><Link to="/upgrade" className="hover:text-white transition-colors">KKOneURL Pro</Link></li>
              </ul>
            </div>

            {/* Developers */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/40 mb-4">Developers</h4>
              <ul className="space-y-2.5 text-sm text-white/60">
                <li><Link to="/api-docs" className="hover:text-white transition-colors">API Docs</Link></li>
                <li><Link to="/settings" className="hover:text-white transition-colors">API Keys</Link></li>
                <li><a href="mailto:softgenzservices@gmail.com" className="hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/40 mb-4">Legal</h4>
              <ul className="space-y-2.5 text-sm text-white/60">
                <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4">
              <span>© {new Date().getFullYear()} KKOneURL</span>
              <span className="text-white/15">•</span>
              <span className="flex items-center gap-1.5"><Globe2 size={13} className="text-purple-light" /> Global Edge</span>
              <span className="flex items-center gap-1.5"><Shield size={13} className="text-cyan" /> TLS Encrypted</span>
            </div>
            <div className="flex items-center gap-3">
              <a
                href="mailto:softgenzservices@gmail.com"
                className="text-white/50 hover:text-white transition-colors"
              >
                softgenzservices@gmail.com
              </a>
              <a
                href="https://softgenz.kanniyakumarione.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-white/65 hover:text-white hover:border-white/20 transition-all"
              >
                Built by <span className="text-purple-light font-semibold">SoftGenz</span>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
