import { Bell, Menu, Plus, Search, X, Clock, Shield, TrendingUp, Zap } from 'lucide-react';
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
      default: return <Bell size={14} />;
    }
  };

  return (
    <header className="sticky top-0 z-[90] h-16 border-b border-white/[0.06] bg-bg-primary/80 backdrop-blur-xl px-4 sm:px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1">
        <button className="lg:hidden p-2 text-white/50 hover:text-white rounded-lg hover:bg-white/[0.05]" onClick={onMenuClick}>
          <Menu size={19} />
        </button>

        {/* Command Search Bar */}
        <div className={`
          hidden md:flex items-center gap-2.5 bg-bg-secondary border border-white/[0.08] px-3.5 py-2 rounded-xl transition-all duration-200
          ${searching ? 'w-full max-w-md border-purple/50 ring-2 ring-purple/10' : 'w-72'}
        `}>
          <Search size={15} className="text-white/30 shrink-0" />
          <input
            className="bg-transparent border-none outline-none text-xs text-white w-full placeholder:text-white/30"
            placeholder="Search links and press Enter..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={handleSearchSubmit}
            onFocus={() => setSearching(true)}
            onBlur={() => { if (!query) setSearching(false); }}
          />
          {query ? (
            <button onClick={() => { setQuery(''); setSearching(false); }} className="text-white/30 hover:text-white">
              <X size={13} />
            </button>
          ) : (
            <kbd className="text-[10px] font-mono text-white/25 bg-white/[0.04] border border-white/[0.07] px-1.5 py-0.5 rounded">
              ⌘K
            </kbd>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {/* Notifications */}
        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setShowNotifs(!showNotifs)}
            className={`relative w-9 h-9 flex items-center justify-center rounded-xl transition-all border
              ${showNotifs ? 'bg-purple/10 border-purple/40 text-white' : 'bg-white/[0.03] border-white/[0.07] text-white/50 hover:text-white hover:border-white/[0.15]'}
            `}
          >
            <Bell size={17} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-pink text-white text-[9px] font-bold rounded-full flex items-center justify-center border-2 border-bg-primary">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifs && (
            <div className="absolute right-0 mt-2.5 w-80 bg-bg-card border border-white/[0.09] rounded-2xl shadow-2xl z-[100] overflow-hidden">
              <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between bg-white/[0.02]">
                <span className="text-[11px] font-bold uppercase tracking-wider text-white/50">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[11px] font-semibold text-purple-light hover:text-white transition-colors"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-[380px] overflow-y-auto">
                {safeNotifications.length === 0 ? (
                  <div className="p-8 text-center">
                    <Bell size={26} className="mx-auto mb-2.5 opacity-15" />
                    <p className="text-xs text-white/30 font-medium">No notifications yet</p>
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
                          <div className="mt-0.5 w-7 h-7 rounded-lg bg-white/[0.04] flex items-center justify-center shrink-0">
                            {getIcon(n.type)}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-white mb-0.5 truncate">{n.title}</p>
                            <p className="text-xs text-white/45 line-clamp-2 mb-1.5">{n.message}</p>
                            <div className="flex items-center gap-1.5 text-[10px] text-white/30">
                              <Clock size={10} />
                              {new Date(n.created_at).toLocaleDateString()}
                            </div>
                          </div>
                          {!n.is_read && <div className="w-1.5 h-1.5 rounded-full bg-purple-light mt-1.5" />}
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
          className="btn btn-primary !py-2 !px-4 !rounded-xl text-xs"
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
