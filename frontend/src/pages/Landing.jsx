import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Zap, ArrowRight, Link2, BarChart3, QrCode, Globe,
  Smartphone, ChevronRight, Activity, Shield,
  ChevronDown, Globe2, Lock, Sparkles, CheckCircle2, ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';

const FEATURES = [
  {
    icon: <Link2 size={20} />,
    accent: 'text-purple-light bg-purple/10 border-purple/20',
    title: 'Custom Branded Slugs',
    desc: 'Replace messy query strings with clean, memorable short links that lift click-through rates across every channel.',
    span: 'md:col-span-4'
  },
  {
    icon: <BarChart3 size={20} />,
    accent: 'text-cyan bg-cyan/10 border-cyan/20',
    title: 'Real-Time Telemetry',
    desc: 'Track clicks, unique visitors, browsers, and countries the millisecond a link is opened.',
    span: 'md:col-span-2'
  },
  {
    icon: <QrCode size={20} />,
    accent: 'text-green bg-green/10 border-green/20',
    title: 'Dynamic QR Studio',
    desc: 'Generate crisp, high-contrast QR codes in custom palettes ready for print or screens.',
    span: 'md:col-span-2'
  },
  {
    icon: <Globe size={20} />,
    accent: 'text-orange bg-orange/10 border-orange/20',
    title: 'Smart Geo & A/B Routing',
    desc: 'Route visitors by country, split-test landing pages, and optimize conversions automatically.',
    span: 'md:col-span-2'
  },
  {
    icon: <Smartphone size={20} />,
    accent: 'text-pink bg-pink/10 border-pink/20',
    title: 'OS-Aware Deep Links',
    desc: 'Automatically send iOS users to the App Store and Android users to Google Play.',
    span: 'md:col-span-2'
  },
  {
    icon: <Shield size={20} />,
    accent: 'text-purple-light bg-purple/10 border-purple/20',
    title: 'Password Gates & Expiry',
    desc: 'Lock sensitive destinations behind a password screen or schedule automatic link expiration.',
    span: 'md:col-span-6'
  },
];

const STEPS = [
  { num: '01', title: 'Drop your URL', desc: 'Paste any long destination link into the command bar—no clutter, zero friction.' },
  { num: '02', title: 'Configure rules', desc: 'Attach a custom slug, password gate, expiration timer, or device/A-B routing.' },
  { num: '03', title: 'Measure every click', desc: 'Watch live telemetry roll in with device, browser, and country breakdowns.' }
];

const FAQS = [
  { q: 'Is KKOneURL free to use?', a: 'Yes. Our Free plan includes up to 100 standard short links, QR code generation, bio pages, and core analytics. Upgrade to Pro anytime for unlimited links, custom slugs, and deep geo-analytics.' },
  { q: 'How fast are redirects?', a: 'Redirects execute directly at the edge with minimal overhead, routing visitors to their destination in milliseconds while recording telemetry.' },
  { q: 'Can I customize my short links?', a: 'Pro members can set custom back-half slugs (e.g. /launch) and organize links into bundles, plus create a custom public @username bio page.' },
  { q: 'Do my links expire?', a: 'Links never expire unless you explicitly set an expiration date or pause/delete them from your dashboard.' }
];

const Landing = () => {
  const [url, setUrl] = useState('');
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

  return (
    <div className="min-h-screen bg-bg-primary text-[#f4f4f6] overflow-x-hidden relative">
      <Helmet>
        <title>KKOneURL | Modern URL Shortener, QR Studio & Link Analytics</title>
        <meta name="description" content="Shorten, brand, and track every link with KKOneURL. Built for creators and high-growth teams with real-time analytics, QR codes, and bio pages." />
        <meta name="keywords" content="url shortener, link analytics, branded links, qr code generator, link in bio" />
        <meta property="og:title" content="KKOneURL | Precision Link Infrastructure" />
        <meta property="og:description" content="Transform long URLs into fast, trackable, branded links." />
        <meta name="twitter:card" content="summary_large_image" />
      </Helmet>

      {/* Subtle Ambient Backdrop */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-purple/[0.09] blur-[140px] rounded-full" />
        <div className="absolute bottom-0 right-0 w-[600px] h-[400px] bg-cyan/[0.05] blur-[140px] rounded-full" />
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,black_40%,transparent_80%)]" />
      </div>

      {/* Floating Glass Navbar */}
      <header className="fixed top-4 left-4 right-4 z-50">
        <div className="max-w-6xl mx-auto h-14 px-4 sm:px-6 rounded-2xl bg-bg-secondary/80 backdrop-blur-2xl border border-white/[0.08] shadow-[0_12px_40px_rgba(0,0,0,0.45)] flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple to-purple-dark flex items-center justify-center text-[#04120c] shadow-sm group-hover:brightness-110 transition-all">
              <Zap size={16} fill="currentColor" />
            </div>
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              kkone<span className="text-purple-light">url</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-white/50">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#workflow" className="hover:text-white transition-colors">Workflow</a>
            <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
            <Link to="/api-docs" className="hover:text-white transition-colors">API</Link>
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
        <section className="pt-32 sm:pt-40 pb-20 px-6 max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-white/75 mb-7">
                <span className="w-2 h-2 rounded-full bg-purple animate-pulse" />
                <span>Next-gen link infrastructure</span>
                <span className="text-white/25">•</span>
                <span className="text-purple-light font-semibold">v2.0 Live</span>
              </div>

              <h1 className="text-4xl sm:text-6xl lg:text-[64px] font-extrabold tracking-[-0.035em] leading-[1.03] mb-6 text-white">
                Shorten links with <br className="hidden sm:block" />
                <span className="gradient-text">surgical precision.</span>
              </h1>

              <p className="text-base sm:text-lg text-white/55 max-w-xl mx-auto lg:mx-0 mb-9 leading-relaxed">
                Turn long URLs into clean, branded endpoints with real-time click telemetry, dynamic QR codes, password gates, and custom bio pages.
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
                <div className="mt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-white/40">
                  <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-purple-light" /> Free tier included</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-purple-light" /> Instant QR codes</span>
                  <span className="flex items-center gap-1.5"><CheckCircle2 size={13} className="text-purple-light" /> Developer REST API</span>
                </div>
              </div>
            </div>

            {/* Right: Crisp Bento Telemetry Card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-bg-card/95 border border-white/[0.08] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.6)] relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-purple/50 to-transparent" />

                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-purple/10 border border-purple/20 flex items-center justify-center text-purple-light">
                      <Activity size={18} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">Live Link Telemetry</p>
                      <p className="text-[11px] font-mono text-white/40">kkoneurl.kanniyakumarione.com/launch</p>
                    </div>
                  </div>
                  <span className="badge bg-purple/10 text-purple-light border border-purple/20 text-[11px]">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-light animate-pulse" /> Active
                  </span>
                </div>

                {/* Mini Metric Grid */}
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

                {/* Progress Bars */}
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

                {/* Bottom Rule Pill */}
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

        {/* Metrics Strip */}
        <section className="border-y border-white/[0.06] bg-white/[0.015]">
          <div className="max-w-6xl mx-auto px-6 py-10 grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { val: '12M+', label: 'Links Shortened' },
              { val: '450M+', label: 'Clicks Tracked' },
              { val: '99.98%', label: 'Edge Uptime' },
              { val: '<35ms', label: 'Median Redirect' },
            ].map((stat) => (
              <div key={stat.label} className="text-center md:text-left">
                <p className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">{stat.val}</p>
                <p className="text-xs text-white/40 font-medium mt-1">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Bento Features Grid */}
        <section id="features" className="py-24 px-6 max-w-6xl mx-auto">
          <div className="max-w-2xl mb-14">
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

        {/* Workflow */}
        <section id="workflow" className="py-24 border-y border-white/[0.06] bg-bg-secondary/40">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-xl mx-auto mb-16">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-cyan mb-3">Workflow</p>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Three steps from URL to insight</h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {STEPS.map((s) => (
                <div key={s.num} className="rounded-2xl bg-bg-card/70 border border-white/[0.07] p-7">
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

        {/* FAQ */}
        <section id="faq" className="py-24 px-6 max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-purple-light mb-3">FAQ</p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Common questions</h2>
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
        <section className="py-20 px-6 max-w-5xl mx-auto">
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
      <footer className="border-t border-white/[0.06] bg-bg-secondary/60 py-14 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-10 mb-12">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-purple flex items-center justify-center text-[#04120c]">
                  <Zap size={16} fill="currentColor" />
                </div>
                <span className="font-display text-lg font-extrabold text-white">kkoneurl</span>
              </div>
              <p className="text-sm text-white/45 max-w-sm leading-relaxed mb-4">
                Modern link management, QR studio, and real-time analytics for teams and creators.
              </p>
              <a href="mailto:softgenzservices@gmail.com" className="text-xs font-semibold text-purple-light hover:underline">
                softgenzservices@gmail.com
              </a>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-4">Product</h4>
              <ul className="space-y-2.5 text-sm text-white/60">
                <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                <li><a href="#workflow" className="hover:text-white transition-colors">Workflow</a></li>
                <li><a href="#faq" className="hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white/40 mb-4">Resources</h4>
              <ul className="space-y-2.5 text-sm text-white/60">
                <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link to="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                <li><Link to="/api-docs" className="hover:text-white transition-colors">Developer API</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/35">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5"><Globe2 size={13} /> Global Edge</span>
              <span className="flex items-center gap-1.5"><Shield size={13} /> TLS Encrypted</span>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <span>© {new Date().getFullYear()} KKOneURL</span>
              <a
                href="https://softgenz.kanniyakumarione.com"
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-white/60 hover:text-white transition-colors"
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
