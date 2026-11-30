import { Bell, Menu, Plus, Search, X, Clock, Shield, TrendingUp, Zap, CheckCheck } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import * as api from '../api';

const Topbar = ({ onMenuClick, onShorten }) => {
  const navigate = useNavigate();
  const [searching, setSearching] = useState(false);
  const [query, setQuery] = useState('');
  const [showNotifs, setShowNotifs] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const dropdownRef = useRef(null);
  const safeNotifications = Array.isArray(notifications) ? notifications : [];

  const unreadCount = safeNotifications.filter(n => !n.is_read).length;

  useEffect(() => {
    const loadNotifs = async () => {
      try {
        const { data } = await api.fetchNotifications();
        setNotifications(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Notif load error:', err);
      }
    };
    loadNotifs();
    const interval = setInterval(loadNotifs, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowNotifs(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      setNotifications(safeNotifications.map(n => ({ ...n, is_read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      setNotifications(safeNotifications.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) {
      console.error(err);
    }
  };

  const handleSearchSubmit = (e) => {
    if (e.key === 'Enter' && query.trim()) {
      navigate(`/links?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'milestone': return <TrendingUp size={14} className="text-green" />;
      case 'security': return <Shield size={14} className="text-pink" />;
      case 'system': return <Zap size={14} className="text-purple-light" />;
      default: return <Bell size={14} className="text-white/60" />;
    }
  };

  return (
    <header className="sticky top-0 z-[90] h-16 border-b border-white/[0.06] bg-bg-primary/85 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        <button
          className="lg:hidden p-2 text-white/50 hover:text-white rounded-lg hover:bg-white/[0.05] transition-colors"
          onClick={onMenuClick}
        >
          <Menu size={19} />
        </button>

        {/* Crisp Command Search Bar */}
        <div
          className={`
            hidden md:flex items-center gap-2.5 w-80 bg-bg-secondary/90 border px-3 py-1.5 rounded-[10px] transition-colors duration-200
            ${searching
              ? 'border-purple/60 ring-2 ring-purple/10 bg-bg-card'
              : 'border-white/[0.08] hover:border-white/[0.15]'}
          `}
        >
          <Search size={14} className={searching ? 'text-purple-light shrink-0' : 'text-white/35 shrink-0'} />
          <input
            className="bg-transparent border-none outline-none text-[13px] text-white w-full placeholder:text-white/30 py-0.5"
            placeholder="Search links, slugs..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleSearchSubmit}
            onFocus={() => setSearching(true)}
            onBlur={() => { if (!query) setSearching(false); }}
          />
          {query && (
            <button
              onClick={() => { setQuery(''); setSearching(false); }}
              className="p-0.5 rounded text-white/35 hover:text-white transition-colors"
            >
              <X size={13} />
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        {/* Notifications */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className={`relative w-9 h-9 flex items-center justify-center rounded-[10px] transition-all border
              ${showNotifs
                ? 'bg-purple/10 border-purple/40 text-purple-light'
                : 'bg-bg-secondary border-white/[0.08] text-white/55 hover:text-white hover:border-white/[0.16]'}
            `}
            title="Notifications"
          >
            <Bell size={16} strokeWidth={1.8} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 bg-pink text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-bg-primary">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2.5 w-80 sm:w-96 bg-bg-card border border-white/[0.09] rounded-2xl shadow-[0_24px_60px_rgba(0,0,0,0.65)] z-[100] overflow-hidden animate-fade-in">
              <div className="h-px bg-gradient-to-r from-transparent via-purple/40 to-transparent" />
              <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between bg-bg-secondary/70">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.5 rounded-md bg-purple/15 text-purple-light text-[10px] font-mono font-bold">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-purple-light hover:text-white transition-colors"
                  >
                    <CheckCheck size={13} /> Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-[360px] overflow-y-auto">
                {safeNotifications.length === 0 ? (
                  <div className="px-6 py-10 text-center space-y-2.5">
                    <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center mx-auto text-white/30">
                      <Bell size={19} strokeWidth={1.6} />
                    </div>
                    <p className="text-xs font-bold text-white/75">All caught up</p>
                    <p className="text-[11px] text-white/35 max-w-[220px] mx-auto leading-relaxed">
                      Click milestones and security alerts will show up here.
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-white/[0.05]">
                    {safeNotifications.map(n => (
                      <div
                        key={n.id}
                        className={`p-3.5 hover:bg-white/[0.03] transition-colors cursor-pointer ${!n.is_read ? 'bg-purple/[0.04]' : ''}`}
                        onClick={() => handleMarkRead(n.id)}
                      >
                        <div className="flex gap-3">
                          <div className="mt-0.5 w-8 h-8 rounded-[10px] bg-white/[0.04] border border-white/[0.07] flex items-center justify-center shrink-0">
                            {getIcon(n.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-white mb-0.5 truncate">{n.title}</p>
                            <p className="text-xs text-white/50 line-clamp-2 mb-1.5 leading-relaxed">{n.message}</p>
                            <div className="flex items-center gap-1.5 text-[10px] text-white/30">
                              <Clock size={10} />
                              {new Date(n.created_at).toLocaleDateString()}
                            </div>
                          </div>
                          {!n.is_read && <div className="w-1.5 h-1.5 rounded-full bg-purple-light mt-1.5 shrink-0" />}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Create Button */}
        <button
          className="btn btn-primary !py-2 !px-3.5 !rounded-[10px] text-xs"
          onClick={onShorten}
        >
          <Plus size={15} />
          <span className="hidden sm:inline">New Link</span>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
