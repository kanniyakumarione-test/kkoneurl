import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Copy, Check, Terminal, Code2, Globe, ShieldCheck, KeyRound, ChevronRight
} from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Helmet } from 'react-helmet-async';
import BrandMark from '../components/BrandMark';

const ENDPOINTS = [
  {
    id: 'shorten-api-key',
    method: 'POST',
    path: '/api/links/api/v1/shorten',
    auth: 'x-api-key',
    desc: 'Create a short link programmatically using your Pro API key. Supports custom slugs, titles, password protection, expiration, and A/B testing.',
    request: `{
  "originalUrl": "https://example.com/launch",
  "customSlug": "spring-launch",
  "title": "Spring Launch",
  "password": "optional-password",
  "expiresAt": "2026-12-31T23:59:59Z"
}`,
    response: `{
  "id": "b7f9c120-...",
  "short_code": "spring-launch",
  "original_url": "https://example.com/launch",
  "title": "Spring Launch",
  "clicks": 0
}`
  },
  {
    id: 'list-links',
    method: 'GET',
    path: '/api/links',
    auth: 'Bearer Token',
    desc: 'Fetch all short links owned by the authenticated account, ordered by creation date descending.',
    response: `[
  {
    "id": "b7f9c120-...",
    "short_code": "spring-launch",
    "original_url": "https://example.com/launch",
    "clicks": 1240,
    "unique_clicks": 980,
    "is_active": true
  }
]`
  },
  {
    id: 'link-analytics',
    method: 'GET',
    path: '/api/links/:id/analytics',
    auth: 'Bearer Token',
    desc: 'Retrieve device, browser, geographic, and 30-day daily click breakdown for a specific link.',
    response: `{
  "id": "b7f9c120-...",
  "clicks": 1240,
  "unique_clicks": 980,
  "device_stats": { "desktop": 790, "mobile": 410, "tablet": 40 },
  "geo_stats": { "United States": 520, "India": 410 },
  "daily_clicks": [{ "date": "2026-11-28", "clicks": 145 }]
}`
  },
  {
    id: 'public-stats',
    method: 'GET',
    path: '/api/public-stats',
    auth: 'Public',
    desc: 'Fetch platform-wide aggregate link, click, and user counts.',
    response: `{
  "totalLinks": 12450,
  "totalClicks": 450120,
  "activeUsers": 2540
}`
  }
];

const ApiDocs = () => {
  const navigate = useNavigate();
  const toast = useToast();
  const { user } = useAuth();
  const [copiedId, setCopiedId] = useState('');

  const baseUrl = 'https://kkoneurl.kanniyakumarione.com';

  const handleCopy = (text, id, label) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast(`${label} copied!`, 'success');
    setTimeout(() => setCopiedId(''), 1800);
  };

  return (
    <div className="min-h-screen bg-bg-primary text-[#f4f4f6] relative overflow-x-hidden">
      <Helmet>
        <title>Developer Hub | KKOneURL API Documentation</title>
        <meta name="description" content="Full API documentation for KKOneURL. Integrate professional link shortening and analytics directly into your own applications." />
        <link rel="canonical" href="https://kkoneurl.kanniyakumarione.com/api-docs" />
        <meta property="og:url" content="https://kkoneurl.kanniyakumarione.com/api-docs" />
        <meta property="og:title" content="Developer Hub | KKOneURL API Documentation" />
        <meta property="og:description" content="Full API documentation for KKOneURL. Integrate professional link shortening and analytics directly into your own applications." />
        <meta name="twitter:title" content="Developer Hub | KKOneURL API Documentation" />
        <meta name="twitter:description" content="Full API documentation for KKOneURL. Integrate professional link shortening and analytics directly into your own applications." />
      </Helmet>

      {/* Ambient Backdrop */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 left-1/3 w-[800px] h-[420px] bg-purple/[0.08] blur-[140px] rounded-full" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[350px] bg-cyan/[0.05] blur-[140px] rounded-full" />
      </div>

      {/* Top Navbar */}
      <header className="fixed top-3 left-4 right-4 z-50">
        <div className="max-w-[1380px] mx-auto h-14 px-4 sm:px-6 rounded-2xl bg-bg-secondary/85 backdrop-blur-2xl border border-white/[0.08] shadow-[0_12px_40px_rgba(0,0,0,0.45)] flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2.5">
              <BrandMark size={30} />
              <span className="font-display text-lg font-extrabold tracking-tight text-white">
                kkone<span className="text-purple-light">url</span>
              </span>
            </Link>
            <span className="hidden sm:inline-flex text-white/20">/</span>
            <span className="hidden sm:inline-flex text-xs font-semibold text-white/60">API Docs</span>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => navigate('/')}
              className="btn btn-secondary !py-1.5 !px-3.5 !text-xs !rounded-xl"
            >
              <ArrowLeft size={13} /> Home
            </button>
            <button
              onClick={() => navigate(user ? '/settings' : '/login')}
              className="btn btn-primary !py-1.5 !px-4 !text-xs !rounded-xl"
            >
              {user ? 'Manage API Key' : 'Get API Key'} <ChevronRight size={13} />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12 pt-24 pb-16">
        {/* Compact Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-white/[0.07] mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple/10 border border-purple/20 text-purple-light text-[11px] font-bold uppercase tracking-wider mb-3">
              <Code2 size={12} /> Developer Reference
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
              REST API Documentation
            </h1>
          </div>
          <span className="badge bg-white/[0.04] border border-white/[0.08] text-white/55 font-mono text-xs w-fit">
            v2.4.0 • Stable
          </span>
        </div>

        {/* 2-Column Docs Grid */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Sticky Reference */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
            <div className="card !p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                <Globe size={16} className="text-purple-light" /> Base URL
              </div>
              <div className="bg-bg-primary px-3.5 py-2.5 rounded-xl border border-white/[0.08] flex items-center justify-between gap-2">
                <code className="text-purple-light text-xs font-mono truncate">{baseUrl}</code>
                <button
                  onClick={() => handleCopy(baseUrl, 'base', 'Base URL')}
                  className="text-white/40 hover:text-white transition-colors shrink-0"
                >
                  {copiedId === 'base' ? <Check size={14} className="text-purple-light" /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            <div className="card !p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                <KeyRound size={16} className="text-cyan" /> API Key Auth (Server-to-Server)
              </div>
              <p className="text-xs text-white/55 leading-relaxed">
                For programmatic link shortening, generate a key in <span className="text-white font-semibold">Settings → Developer API</span> and pass it via the <code className="font-mono text-purple-light">x-api-key</code> header.
              </p>
            </div>

            <div className="card !p-5 space-y-3">
              <div className="flex items-center gap-2.5 text-sm font-bold text-white">
                <ShieldCheck size={16} className="text-green" /> Endpoints
              </div>
              <nav className="space-y-1">
                {ENDPOINTS.map((ep) => (
                  <a
                    key={ep.id}
                    href={`#${ep.id}`}
                    className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-white/60 hover:text-white hover:bg-white/[0.04] transition-colors"
                  >
                    <span className="font-mono truncate">{ep.path}</span>
                    <span className={`text-[10px] font-bold ml-2 ${ep.method === 'POST' ? 'text-purple-light' : 'text-cyan'}`}>
                      {ep.method}
                    </span>
                  </a>
                ))}
              </nav>
            </div>
          </aside>

          {/* Right Endpoints */}
          <div className="lg:col-span-8 space-y-6">
            {ENDPOINTS.map((ep) => (
              <section key={ep.id} id={ep.id} className="card !p-6 space-y-5 scroll-mt-24">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold ${ep.method === 'POST' ? 'bg-purple/15 text-purple-light border border-purple/25' : 'bg-cyan/15 text-cyan border border-cyan/25'}`}>
                      {ep.method}
                    </span>
                    <code className="text-sm sm:text-base font-mono font-semibold text-white truncate">{ep.path}</code>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="badge bg-white/[0.04] border border-white/[0.08] text-white/60 text-[11px]">
                      {ep.auth}
                    </span>
                    <button
                      onClick={() => handleCopy(`${baseUrl}${ep.path}`, ep.id, 'Endpoint URL')}
                      className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white transition-colors"
                      title="Copy URL"
                    >
                      {copiedId === ep.id ? <Check size={14} className="text-purple-light" /> : <Copy size={14} />}
                    </button>
                  </div>
                </div>

                <p className="text-sm text-white/60 leading-relaxed">{ep.desc}</p>

                <div className={`grid ${ep.request ? 'md:grid-cols-2' : ''} gap-4`}>
                  {ep.request && (
                    <div className="rounded-xl bg-bg-primary border border-white/[0.07] overflow-hidden">
                      <div className="px-3.5 py-2 border-b border-white/[0.06] bg-white/[0.02] text-[10px] font-bold uppercase tracking-wider text-white/40">
                        Request Body (JSON)
                      </div>
                      <pre className="p-4 text-xs font-mono text-purple-light overflow-x-auto leading-relaxed">
                        {ep.request}
                      </pre>
                    </div>
                  )}
                  <div className="rounded-xl bg-bg-primary border border-white/[0.07] overflow-hidden">
                    <div className="px-3.5 py-2 border-b border-white/[0.06] bg-white/[0.02] text-[10px] font-bold uppercase tracking-wider text-white/40">
                      Example Response
                    </div>
                    <pre className="p-4 text-xs font-mono text-white/80 overflow-x-auto leading-relaxed">
                      {ep.response}
                    </pre>
                  </div>
                </div>
              </section>
            ))}

            {/* Bottom CTA */}
            <div className="rounded-2xl bg-gradient-to-br from-bg-card to-bg-secondary border border-white/[0.08] p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
              <div>
                <h3 className="text-xl font-extrabold text-white mb-1">Ready to integrate?</h3>
                <p className="text-xs sm:text-sm text-white/50">Generate your API key in Settings and start shortening links in seconds.</p>
              </div>
              <button
                onClick={() => navigate(user ? '/settings' : '/login')}
                className="btn btn-primary !py-3 !px-6 shrink-0"
              >
                {user ? 'Open Settings' : 'Get API Key'}
              </button>
            </div>
          </div>
        </div>

        <footer className="mt-16 pt-8 border-t border-white/[0.06] flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-white/35">
          <div className="flex items-center gap-2">
            <Terminal size={13} /> KKOneURL Developer Platform
          </div>
          <span>API v2.4.0</span>
        </footer>
      </main>
    </div>
  );
};

export default ApiDocs;
