import { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Link2, BarChart3, QrCode,
  Users, Settings, X, LogOut, Shield, Sparkles, AlertTriangle, ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import * as api from '../api';
import BrandMark from './BrandMark';

const navItems = [
  { path: '/dashboard', icon: <LayoutDashboard size={17} strokeWidth={1.75} />, label: 'Dashboard' },
  { path: '/links', icon: <Link2 size={17} strokeWidth={1.75} />, label: 'My Links' },
  { path: '/analytics', icon: <BarChart3 size={17} strokeWidth={1.75} />, label: 'Analytics' },
  { path: '/qr', icon: <QrCode size={17} strokeWidth={1.75} />, label: 'QR Studio' },
  { path: '/bio', icon: <Users size={17} strokeWidth={1.75} />, label: 'Bio Page' },
  { path: '/settings', icon: <Settings size={17} strokeWidth={1.75} />, label: 'Settings' },
];

const adminNavItem = { path: '/admin', icon: <Shield size={17} strokeWidth={1.75} />, label: 'Admin Panel' };

const Sidebar = ({ open, onClose, links = [], activeTeamId = '', onTeamChange }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, logout, isAdmin, isExpiringSoon } = useAuth();
  const [teams, setTeams] = useState([]);

  useEffect(() => {
    if (!user) return;
    api.fetchTeams()
      .then(({ data }) => {
        const owned = (data?.owned || []).map(t => ({ id: t.id, name: t.name }));
        const member = (data?.memberOf || []).filter(m => m.teams).map(m => ({ id: m.teams.id, name: m.teams.name }));
        const merged = [...owned, ...member].filter((t, i, arr) => arr.findIndex(x => x.id === t.id) === i);
        setTeams(merged);
      })
      .catch(() => {});
  }, [user]);

  const visibleNavItems = isAdmin ? [...navItems, adminNavItem] : navItems;

  const linkCount = links.length;
  const isProOrAdmin = profile?.plan === 'pro' || isAdmin;
  const linkLimit = profile?.linkLimit || 100;
  const percentage = isProOrAdmin ? 100 : Math.min((linkCount / linkLimit) * 100, 100);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100] lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed lg:sticky top-0 left-0 h-screen w-[260px] bg-bg-secondary border-r border-white/[0.06]
          flex flex-col z-[101] transition-transform duration-300 ease-out
          ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.06]">
          <div className="flex items-center gap-2.5 cursor-pointer" onClick={() => { onClose(); navigate('/dashboard'); }}>
            <BrandMark size={30} />
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              kkone<span className="text-purple-light">url</span>
            </span>
          </div>
          <button className="lg:hidden p-1.5 text-white/40 hover:text-white rounded-lg" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
          {teams.length > 0 && onTeamChange && (
            <div className="px-1 pb-4">
              <p className="px-2 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white/30">Active Space</p>
              <select
                value={activeTeamId}
                onChange={(e) => onTeamChange(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-bg-card border border-white/[0.08] text-xs font-semibold text-white outline-none focus:border-purple/60"
              >
                <option value="" className="bg-bg-card text-white">Personal Workspace</option>
                {teams.map(t => (
                  <option key={t.id} value={t.id} className="bg-bg-card text-white">Team: {t.name}</option>
                ))}
              </select>
            </div>
          )}
          <p className="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white/30">Workspace</p>
          {visibleNavItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                className={`
                  relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold transition-all duration-150
                  ${isActive
                    ? 'bg-white/[0.06] text-white border border-white/[0.08]'
                    : 'text-white/50 hover:text-white hover:bg-white/[0.03] border border-transparent'}
                `}
              >
                {isActive && (
                  <span className="absolute left-0 top-2 bottom-2 w-0.5 rounded-full bg-purple-light" />
                )}
                <span className={isActive ? 'text-purple-light' : 'text-white/40'}>
                  {item.icon}
                </span>
                <span className="flex-1">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Usage & Plan */}
        <div className="px-3 pb-3 space-y-2.5">
          {isExpiringSoon && (
            <div
              onClick={() => { onClose(); navigate('/upgrade'); }}
              className="p-3 bg-pink/10 border border-pink/25 rounded-xl cursor-pointer hover:bg-pink/15 transition-colors"
            >
              <div className="flex items-center gap-1.5 text-pink text-[11px] font-bold">
                <AlertTriangle size={13} /> Renewal Required
              </div>
              <p className="text-[11px] text-white/55 mt-1 leading-snug">Pro expires in &lt;3 days. Renew to keep access.</p>
            </div>
          )}

          <div className="p-3.5 rounded-xl bg-bg-card border border-white/[0.06]">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-bold text-purple-light">
                {isAdmin ? 'Admin' : profile?.plan === 'pro' ? 'Pro Plan' : 'Free Plan'}
              </span>
              <span className="text-[11px] font-mono text-white/40">
                {isProOrAdmin ? `${linkCount}/∞` : `${linkCount}/${linkLimit}`}
              </span>
            </div>
            <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
              <div
                className="h-full bg-purple rounded-full transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>

          {profile?.plan !== 'pro' && !isAdmin && (
            <button
              onClick={() => { onClose(); navigate('/upgrade'); }}
              className="w-full p-3.5 rounded-xl bg-gradient-to-br from-purple/15 to-cyan/5 border border-purple/25 hover:border-purple/45 text-left transition-all group"
            >
              <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
                <span className="flex items-center gap-1.5 text-purple-light">
                  <Sparkles size={13} /> Upgrade to Pro
                </span>
                <ArrowUpRight size={13} className="text-white/40 group-hover:text-white transition-colors" />
              </div>
              <p className="text-[11px] text-white/50">Unlimited links, custom slugs & geo data.</p>
            </button>
          )}
        </div>

        {/* User Footer */}
        <div className="p-3 border-t border-white/[0.06]">
          <div
            onClick={() => { onClose(); navigate('/settings'); }}
            className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple/30 to-cyan/20 border border-white/[0.1] flex items-center justify-center font-bold text-white text-xs shrink-0">
              {profile?.displayName?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-white truncate">{profile?.displayName || user?.email?.split('@')[0]}</p>
              <p className="text-[11px] text-white/40 truncate">{user?.email}</p>
            </div>
            <button
              title="Sign out"
              className="p-1.5 rounded-lg text-white/30 hover:text-pink hover:bg-pink/10 transition-colors"
              onClick={async (e) => {
                e.stopPropagation();
                await logout();
                navigate('/login');
              }}
            >
              <LogOut size={14} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
