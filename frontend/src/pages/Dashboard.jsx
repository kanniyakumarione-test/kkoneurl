import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp, Link2, MousePointerClick, Users, Sparkles, ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import ReferralRewards from '../components/ReferralRewards';

const StatCard = ({ icon, label, value, accentClass }) => (
  <div className="card relative overflow-hidden group hover:border-white/[0.15] transition-all duration-200 cursor-default !p-5">
    <div className="flex items-center justify-between mb-4">
      <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${accentClass}`}>
        {icon}
      </div>
      <span className="text-[11px] font-medium text-white/30">Live</span>
    </div>
    <div className="text-2xl sm:text-3xl font-extrabold font-display tracking-tight text-white mb-0.5">
      {value}
    </div>
    <div className="text-xs text-white/45 font-medium">{label}</div>
  </div>
);

const Dashboard = ({ links }) => {
  const navigate = useNavigate();
  const { profile } = useAuth();
  const safeLinks = useMemo(() => (Array.isArray(links) ? links : []), [links]);
  const [period, setPeriod] = useState('7d');

  const { totalClicks, totalUnique } = useMemo(() => {
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    const startDateStr = startDate.toISOString().split('T')[0];

    let clicks = 0;
    let unique = 0;

    safeLinks.forEach(link => {
      const daily = link.daily_clicks || link.dailyClicks || [];
      daily.forEach(d => {
        if (d.date >= startDateStr) clicks += d.clicks;
      });
      unique += (link.unique_clicks || link.uniqueClicks || 0);
    });

    return { totalClicks: clicks, totalUnique: unique };
  }, [safeLinks, period]);

  const chartData = useMemo(() => {
    const days = period === '7d' ? 7 : period === '30d' ? 30 : 90;
    const data = [];
    const now = new Date();

    const clickMap = {};
    safeLinks.forEach(link => {
      const daily = link.daily_clicks || link.dailyClicks || [];
      daily.forEach(d => {
        clickMap[d.date] = (clickMap[d.date] || 0) + d.clicks;
      });
    });

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      data.push({
        date: dateStr,
        displayDate: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        clicks: clickMap[dateStr] || 0
      });
    }

    return data;
  }, [safeLinks, period]);

  const topLinks = [...safeLinks].sort((a, b) => (b.clicks || 0) - (a.clicks || 0)).slice(0, 5);
  const avgCtr = totalClicks > 0 ? `${Math.round((totalUnique / totalClicks) * 100)}%` : '0%';

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">Overview</h1>
            {profile?.plan === 'pro' && (
              <span className="badge bg-purple/10 text-purple-light border border-purple/25 text-[10px] uppercase tracking-wider">
                <Sparkles size={10} /> Pro
              </span>
            )}
          </div>
          <p className="text-white/45 text-xs sm:text-sm">Tracking {safeLinks.length} links across your workspace.</p>
        </div>

        <div className="inline-flex bg-bg-secondary border border-white/[0.08] p-1 rounded-xl w-fit">
          {['7d', '30d', '90d'].map(p => (
            <button
              key={p}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${period === p ? 'bg-white/[0.1] text-white' : 'text-white/40 hover:text-white'}`}
              onClick={() => setPeriod(p)}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Bento Row */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<MousePointerClick size={18} />}
          label="Period Clicks"
          value={totalClicks.toLocaleString()}
          accentClass="bg-purple/10 border-purple/20 text-purple-light"
        />
        <StatCard
          icon={<Users size={18} />}
          label="Unique Visitors"
          value={totalUnique.toLocaleString()}
          accentClass="bg-cyan/10 border-cyan/20 text-cyan"
        />
        <StatCard
          icon={<Link2 size={18} />}
          label="Total Links"
          value={safeLinks.length.toLocaleString()}
          accentClass="bg-green/10 border-green/20 text-green"
        />
        <StatCard
          icon={<TrendingUp size={18} />}
          label="Unique Ratio"
          value={avgCtr}
          accentClass="bg-orange/10 border-orange/20 text-orange"
        />
      </div>

      {/* Main Chart & Top Links */}
      <div className="grid lg:grid-cols-3 gap-5">
        <div className="card lg:col-span-2 overflow-hidden">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-bold text-base text-white">Click Traffic</h3>
              <p className="text-xs text-white/40">Last {period === '7d' ? '7' : period === '30d' ? '30' : '90'} days activity</p>
            </div>
            <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-purple/10 border border-purple/20">
              <span className="w-1.5 h-1.5 bg-purple-light rounded-full animate-pulse" />
              <span className="text-[10px] font-bold tracking-wider text-purple-light uppercase">Live</span>
            </div>
          </div>
          <div style={{ height: 240, width: '100%', minWidth: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="pgrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="displayDate" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: '#131318', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#34d399', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="clicks" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#pgrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Links */}
        <div className="card flex flex-col">
          <div className="flex items-center justify-between mb-5">
            <h3 className="font-bold text-base text-white">Top Performing</h3>
            <button onClick={() => navigate('/links')} className="text-xs font-semibold text-purple-light hover:text-white flex items-center gap-1">
              View all <ArrowUpRight size={13} />
            </button>
          </div>
          <div className="space-y-2 flex-1">
            {topLinks.length === 0 ? (
              <div className="h-full flex items-center justify-center text-xs text-white/30 py-10">
                No links created yet
              </div>
            ) : (
              topLinks.map((link, i) => (
                <div
                  key={link._id || link.id || i}
                  className="flex items-center gap-3 p-2.5 -mx-2 rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer group"
                  onClick={() => navigate(`/analytics?id=${link._id || link.id}`)}
                >
                  <div className="w-7 h-7 rounded-lg bg-white/[0.04] border border-white/[0.06] flex items-center justify-center text-[11px] font-mono font-bold text-white/40 group-hover:text-purple-light group-hover:border-purple/30">
                    {i + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-white truncate">{link.title || link.short_code}</p>
                    <p className="text-[11px] font-mono text-white/40 truncate">/{link.short_code}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-white">{(link.clicks || 0).toLocaleString()}</p>
                    <p className="text-[10px] text-white/30">clicks</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Referral Program */}
      <ReferralRewards />
    </div>
  );
};

export default Dashboard;
