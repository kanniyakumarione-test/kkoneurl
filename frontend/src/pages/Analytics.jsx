import { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Globe, TrendingUp, Sparkles, Lock, ChevronDown, Download, Smartphone, Monitor } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

import {
  AreaChart, Area, BarChart, Bar, Cell, ResponsiveContainer,
  XAxis, YAxis, CartesianGrid, Tooltip
} from 'recharts';

const COLORS = ['#10b981', '#38bdf8', '#22c55e', '#f59e0b', '#f43f5e'];

const Analytics = ({ links }) => {
  const { profile, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const safeLinks = Array.isArray(links) ? links : [];
  const isPro = profile?.plan === 'pro' || isAdmin;

  const [searchParams] = useSearchParams();
  const [selected, setSelected] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const trendChartRef = useRef(null);
  const [trendChartReady, setTrendChartReady] = useState(false);
  const [trendChartWidth, setTrendChartWidth] = useState(0);

  const selectedId = selected || searchParams.get('id') || safeLinks[0]?._id || safeLinks[0]?.id || '';

  useEffect(() => {
    const el = trendChartRef.current;
    if (!el) return undefined;

    const updateReady = () => {
      const { width, height } = el.getBoundingClientRect();
      setTrendChartReady(width > 0 && height > 0);
      setTrendChartWidth(Math.max(0, Math.floor(width)));
    };

    updateReady();
    const observer = new ResizeObserver(updateReady);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const link = safeLinks.find(l => (l._id || l.id) === selectedId) || safeLinks[0];

  const { chartData, trend } = useMemo(() => {
    if (!link) return { chartData: [], trend: 0 };
    const days = 7; // Currently analytics shows last 7 days by default, can be expanded
    const data = [];
    const now = new Date();
    
    // Create a map of existing clicks
    const clickMap = {};
    const daily = link.daily_clicks || link.dailyClicks || [];
    daily.forEach(d => {
      clickMap[d.date] = (clickMap[d.date] || 0) + d.clicks;
    });

    let currentPeriodTotal = 0;
    let previousPeriodTotal = 0;

    // Fill in every day in the range (7 days)
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const clicks = clickMap[dateStr] || 0;
      
      data.unshift({
        date: dateStr,
        displayDate: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        clicks: clicks
      });
      
      currentPeriodTotal += clicks;
    }

    // Rough trend calculation (vs previous 7 days)
    for (let i = days; i < days * 2; i++) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      previousPeriodTotal += (clickMap[dateStr] || 0);
    }

    let trendValue = 0;
    if (previousPeriodTotal > 0) {
      trendValue = ((currentPeriodTotal - previousPeriodTotal) / previousPeriodTotal) * 100;
    } else if (currentPeriodTotal > 0) {
      trendValue = 100;
    }

    return { chartData: data, trend: trendValue.toFixed(1) };
  }, [link]);

  if (!link) return <div className="p-20 text-center text-white/40 font-bold">No links to analyze.</div>;

  const geoStats = link.geo_stats || link.geoStats || {};
  const deviceStats = link.device_stats || link.deviceStats || { desktop: 0, mobile: 0, tablet: 0 };
  const browserStats = link.browser_stats || link.browserStats || {};

  const geoData = Object.entries(geoStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([country, clicks]) => ({ country, clicks }));

  const deviceData = [
    { name: 'Desktop', value: deviceStats.desktop || 0 },
    { name: 'Mobile', value: deviceStats.mobile || 0 },
    { name: 'Tablet', value: deviceStats.tablet || 0 },
  ];

  const browserData = Object.entries(browserStats)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([name, value]) => ({ name, value }));

  const handleExportCsv = () => {
    if (!isPro) {
      toast('CSV export is a Pro feature.', 'info');
      navigate('/upgrade');
      return;
    }
    const rows = [
      ['Section', 'Key', 'Clicks'],
      ['Summary', 'Total Clicks', link.clicks || 0],
      ['Summary', 'Unique Clicks', link.unique_clicks || link.uniqueClicks || 0],
      ...chartData.map(d => ['Daily', d.date, d.clicks]),
      ...geoData.map(g => ['Country', g.country, g.clicks]),
      ...deviceData.map(d => ['Device', d.name, d.value]),
      ...browserData.map(b => ['Browser', b.name, b.value]),
    ];
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kkoneurl-${link.short_code}-analytics.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast('Analytics CSV exported!', 'success');
  };

  return (
    <div className="space-y-8 animate-fade-in max-w-7xl">
      <div className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black font-display tracking-tight mb-2">Analytics</h1>
          <p className="text-white/40 text-sm">Deep insights for your short links</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handleExportCsv}
            className="btn btn-secondary !py-2.5 !px-4 text-xs"
          >
            <Download size={14} /> Export CSV {!isPro && <Sparkles size={11} className="text-purple-light" />}
          </button>
          <div className="relative min-w-[240px]">
          <button 
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="input !w-full !bg-bg-card border-white/5 flex items-center justify-between group hover:border-purple/50 transition-all"
          >
            <span className="truncate pr-4">{link.title || link.short_code}</span>
            <ChevronDown size={16} className={`text-white/20 group-hover:text-purple transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
          </button>
          
          {dropdownOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-bg-card border border-white/10 rounded-2xl shadow-2xl shadow-black/50 overflow-hidden z-50 animate-fade-in py-2 backdrop-blur-xl">
              {safeLinks.map(l => (
                <button
                  key={l._id || l.id}
                  className={`w-full text-left px-4 py-3 text-sm transition-colors hover:bg-white/5 flex flex-col gap-0.5 ${(l._id || l.id) === selectedId ? 'bg-purple/10 text-purple-light border-l-2 border-purple' : 'text-white/60'}`}
                  onClick={() => {
                    setSelected(l._id || l.id);
                    setDropdownOpen(false);
                  }}
                >
                  <span className="font-bold truncate">{l.title || l.short_code}</span>
                <span className="text-[10px] opacity-40 truncate">kkoneurl.kanniyakumarione.com/{l.short_code}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        </div>
      </div>

      {/* Link Banner */}
      <div className="card !bg-gradient-to-br from-bg-card to-bg-secondary border-purple/20 flex flex-col md:flex-row items-center gap-6">
        <div className="w-16 h-16 bg-gradient-to-tr from-purple to-cyan rounded-2xl flex items-center justify-center text-3xl font-black text-white shadow-xl shadow-purple/20">
          {link.title?.[0] || '🔗'}
        </div>
        <div className="flex-1 text-center md:text-left">
          <h2 className="text-xl font-bold mb-1">{link.title || link.short_code}</h2>
          <p className="text-purple-light font-bold">kkoneurl.kanniyakumarione.com/{link.short_code}</p>
        </div>
        <div className="flex items-center gap-8 px-6 py-4 bg-white/5 rounded-2xl border border-white/5">
          {[
            { val: link.clicks || 0, label: 'Clicks' },
            { val: link.unique_clicks || link.uniqueClicks || 0, label: 'Unique' },
            { val: (link.clicks > 0) ? `${Math.round(((link.unique_clicks || link.uniqueClicks || 0)/link.clicks)*100)}%` : '0%', label: 'CTR' }
          ].map((s, i) => (
            <div key={i} className="text-center">
              <p className="text-xl font-black font-display">{s.val.toLocaleString()}</p>
              <p className="text-[10px] font-bold text-white/30 uppercase tracking-widest mt-1">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Trend */}
        <div className="card">
          <div className="flex items-center justify-between mb-8">
            <h3 className="font-bold">Click Trend</h3>
            <span className={`badge ${trend >= 0 ? 'bg-green/10 text-green' : 'bg-pink/10 text-pink'}`}>
              {trend >= 0 ? <TrendingUp size={12} className="mr-1" /> : null}
              {trend >= 0 ? '+' : ''}{trend}%
            </span>
          </div>
          <div ref={trendChartRef} style={{ height: 220, width: '100%', minHeight: 220, minWidth: 0 }}>
              {trendChartReady && trendChartWidth > 0 ? (
                <AreaChart width={trendChartWidth} height={220} data={chartData}>
                  <defs>
                    <linearGradient id="aG" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.32} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                  <XAxis dataKey="date" hide />
                  <YAxis hide />
                  <Tooltip contentStyle={{ background: '#131318', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                  <Area type="monotone" dataKey="clicks" stroke="#10b981" strokeWidth={2.5} fill="url(#aG)" />
                </AreaChart>
              ) : null}
          </div>
        </div>

        {/* Geo */}
        <div className="card relative overflow-hidden">
          <div className="flex items-center gap-2 mb-8">
            <Globe size={18} className="text-cyan" />
            <h3 className="font-bold">Top Countries</h3>
          </div>
          
          {profile?.plan !== 'pro' && !isAdmin ? (
            <div className="absolute inset-x-0 bottom-0 top-[60px] bg-bg-card/40 backdrop-blur-md z-10 flex flex-col items-center justify-center p-8 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-cyan/10 flex items-center justify-center text-cyan">
                <Lock size={24} />
              </div>
              <div>
                <h4 className="text-sm font-bold mb-1">Geo-Analytics is Locked</h4>
                <p className="text-[10px] text-white/40 max-w-[200px]">Upgrade to Pro to see which countries your clicks are coming from.</p>
              </div>
              <button 
                onClick={() => navigate('/upgrade')}
                className="btn btn-primary !py-2 !px-6 text-[9px] font-black uppercase tracking-widest flex items-center gap-2"
              >
                Upgrade <Sparkles size={10} />
              </button>
            </div>
          ) : null}

          <div className={`space-y-4 ${profile?.plan !== 'pro' && !isAdmin ? 'opacity-20 pointer-events-none select-none' : ''}`}>
            {geoData.length > 0 ? geoData.map((g, i) => (
              <div key={g.country}>
                <div className="flex justify-between text-sm mb-2">
                  <span className="text-white/60">{g.country}</span>
                  <span className="font-black">{g.clicks.toLocaleString()}</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full transition-all duration-1000" 
                    style={{ 
                      width: geoData[0] ? `${Math.round((g.clicks / geoData[0].clicks) * 100)}%` : '0%',
                      backgroundColor: COLORS[i % COLORS.length]
                    }} 
                  />
                </div>
              </div>
            )) : (
              <div className="py-10 text-center text-white/20 text-xs font-black uppercase tracking-widest">No geographic data yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Device & Browser Breakdown (Pro) */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card relative overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Smartphone size={18} className="text-purple-light" />
              <h3 className="font-bold">Device Breakdown</h3>
            </div>
            {!isPro && <span className="badge bg-purple/10 text-purple-light text-[10px]"><Sparkles size={10} /> Pro</span>}
          </div>
          <div className={`h-52 ${!isPro ? 'opacity-20 pointer-events-none select-none' : ''}`}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deviceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip contentStyle={{ background: '#131318', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }} />
                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                  {deviceData.map((entry, idx) => (
                    <Cell key={entry.name} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card relative overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Monitor size={18} className="text-cyan" />
              <h3 className="font-bold">Top Browsers</h3>
            </div>
            {!isPro && <span className="badge bg-purple/10 text-purple-light text-[10px]"><Sparkles size={10} /> Pro</span>}
          </div>
          <div className={`space-y-4 ${!isPro ? 'opacity-20 pointer-events-none select-none' : ''}`}>
            {browserData.length > 0 ? browserData.map((b, i) => (
              <div key={b.name}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-white/70 capitalize">{b.name}</span>
                  <span className="font-bold">{b.value.toLocaleString()}</span>
                </div>
                <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: browserData[0] ? `${Math.round((b.value / browserData[0].value) * 100)}%` : '0%',
                      backgroundColor: COLORS[i % COLORS.length]
                    }}
                  />
                </div>
              </div>
            )) : (
              <div className="py-12 text-center text-white/25 text-xs uppercase tracking-widest font-bold">No browser telemetry yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;
