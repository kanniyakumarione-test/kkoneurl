import { useState, useEffect } from 'react';
import {
  Search, Plus, Copy, ExternalLink, Trash2,
  Lock, Clock, Tag, Link2, Power, Pencil, Activity
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useToast } from '../context/ToastContext';
import MoveToBundleModal from '../components/MoveToBundleModal';
import * as api from '../api';

const LinkCard = ({ link, onDelete, onToggle, onCopy, onMove, onEdit, onCheckHealth, healthStatus }) => {
  const active = link.is_active ?? link.isActive ?? true;
  const navigate = useNavigate();
  const id = link._id || link.id;

  return (
    <div className={`card !p-4 transition-all duration-200 ${!active ? 'opacity-55' : 'hover:border-white/[0.15]'}`}>
      <div className="flex flex-col md:flex-row md:items-center gap-4">
        {/* Left: Icon + URL Info */}
        <div className="flex items-center gap-3.5 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-sm font-bold text-purple-light shrink-0">
            {link.title?.[0]?.toUpperCase() || <Link2 size={16} />}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-0.5 flex-wrap">
              <h3 className="font-bold text-sm text-white truncate max-w-[240px] sm:max-w-md">{link.title || link.short_code}</h3>
              {link.password && <Lock size={12} className="text-orange shrink-0" />}
              {link.expires_at && <Clock size={12} className="text-white/35 shrink-0" />}
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold ${active ? 'bg-purple/10 text-purple-light' : 'bg-white/[0.05] text-white/40'}`}>
                {active ? 'Active' : 'Paused'}
              </span>
              {healthStatus && (
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold ${healthStatus.ok ? 'bg-green/10 text-green' : 'bg-pink/10 text-pink'}`}>
                  {healthStatus.ok ? `OK ${healthStatus.status}` : `Dead ${healthStatus.status || ''}`}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs">
              <a
                href={`https://kkoneurl.kanniyakumarione.com/${link.short_code}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-purple-light hover:underline shrink-0"
              >
                /{link.short_code}
              </a>
              <span className="text-white/15">→</span>
              <span className="text-white/40 truncate">{link.original_url || link.originalUrl}</span>
            </div>
          </div>
        </div>

        {/* Right: Metrics + Actions */}
        <div className="flex items-center justify-between md:justify-end gap-4">
          <div className="flex items-center gap-4 px-3.5 py-1.5 bg-white/[0.03] rounded-xl border border-white/[0.06]">
            <div className="text-center">
              <p className="text-xs font-extrabold text-white">{(link.clicks || 0).toLocaleString()}</p>
              <p className="text-[10px] text-white/35">Clicks</p>
            </div>
            <div className="w-px h-5 bg-white/[0.06]" />
            <div className="text-center">
              <p className="text-xs font-extrabold text-cyan">{Math.round(((link.unique_clicks || 0) / (link.clicks || 1)) * 100)}%</p>
              <p className="text-[10px] text-white/35">Unique</p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button onClick={() => onCopy(`https://kkoneurl.kanniyakumarione.com/${link.short_code}`)} className="p-2 rounded-lg hover:bg-white/[0.06] text-white/40 hover:text-white transition-colors" title="Copy short URL">
              <Copy size={15} />
            </button>
            <button onClick={() => onCheckHealth(id)} className="p-2 rounded-lg hover:bg-white/[0.06] text-white/40 hover:text-green transition-colors" title="Check Link Health">
              <Activity size={15} />
            </button>
            <button onClick={() => onMove(link)} className="p-2 rounded-lg hover:bg-white/[0.06] text-white/40 hover:text-cyan transition-colors" title="Move to Bundle">
              <Tag size={15} />
            </button>
            <button onClick={() => navigate(`/analytics?id=${id}`)} className="p-2 rounded-lg hover:bg-white/[0.06] text-white/40 hover:text-purple-light transition-colors" title="Analytics">
              <ExternalLink size={15} />
            </button>
            <button onClick={() => onEdit(link)} className="p-2 rounded-lg hover:bg-white/[0.06] text-white/40 hover:text-white transition-colors" title="Edit Link">
              <Pencil size={15} />
            </button>
            <button onClick={() => onToggle(id)} className={`p-2 rounded-lg hover:bg-white/[0.06] transition-colors ${active ? 'text-white/40 hover:text-orange' : 'text-purple-light'}`} title={active ? 'Pause Link' : 'Activate Link'}>
              <Power size={15} />
            </button>
            <button onClick={() => onDelete(id)} className="p-2 rounded-lg hover:bg-pink/10 text-white/40 hover:text-pink transition-colors" title="Delete">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Links = ({ links, onDelete, onToggle, onAdd, onEdit, onRefresh }) => {
  const safeLinks = Array.isArray(links) ? links : [];
  const toast = useToast();
  const [searchParams] = useSearchParams();
  const [search, setSearch] = useState(() => searchParams.get('q') || '');
  const [filter, setFilter] = useState('all');
  const [bundleFilter, setBundleFilter] = useState('all');
  const [bundles, setBundles] = useState([]);
  const [selectedLink, setSelectedLink] = useState(null);
  const [healthMap, setHealthMap] = useState({});

  useEffect(() => {
    api.fetchBundles()
      .then(({ data }) => setBundles(Array.isArray(data) ? data : []))
      .catch(() => {});
  }, []);

  const handleCopy = (shortUrl) => {
    navigator.clipboard.writeText(shortUrl);
    toast('Copied to clipboard!', 'success');
  };

  const handleCheckHealth = async (id) => {
    try {
      const { data } = await api.checkLinkHealth(id);
      setHealthMap(prev => ({ ...prev, [id]: data }));
      toast(data.ok ? `Destination healthy (HTTP ${data.status})` : `Destination issue (${data.status || data.message})`, data.ok ? 'success' : 'error');
    } catch {
      toast('Failed to check link health', 'error');
    }
  };

  const filtered = safeLinks.filter(l => {
    const matchesSearch = !search ||
      l.title?.toLowerCase().includes(search.toLowerCase()) ||
      l.short_code?.toLowerCase().includes(search.toLowerCase()) ||
      l.original_url?.toLowerCase().includes(search.toLowerCase());

    const active = l.is_active ?? l.isActive ?? true;
    const matchesFilter =
      filter === 'all' ||
      (filter === 'active' && active) ||
      (filter === 'inactive' && !active);

    const matchesBundle =
      bundleFilter === 'all' ||
      (bundleFilter === 'none' ? !l.bundle_id : l.bundle_id === bundleFilter);

    return matchesSearch && matchesFilter && matchesBundle;
  });

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1">My Links</h1>
          <p className="text-white/45 text-xs sm:text-sm">Managing {safeLinks.length} short links across your workspace.</p>
        </div>
        <button className="btn btn-primary !rounded-xl w-fit" onClick={onAdd}>
          <Plus size={16} /> Create Link
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 flex items-center gap-2.5 bg-bg-secondary border border-white/[0.08] px-4 py-2.5 rounded-xl focus-within:border-purple/60 transition-colors">
          <Search size={16} className="text-white/30 shrink-0" />
          <input
            className="bg-transparent border-none outline-none text-sm text-white w-full placeholder:text-white/25"
            placeholder="Search by title, slug, or destination URL..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          value={bundleFilter}
          onChange={e => setBundleFilter(e.target.value)}
          className="input md:w-48 !py-2.5 !text-xs"
        >
          <option value="all" className="bg-bg-card text-white">All Bundles</option>
          <option value="none" className="bg-bg-card text-white">Unbundled</option>
          {bundles.map(b => (
            <option key={b.id} value={b.id} className="bg-bg-card text-white">{b.name}</option>
          ))}
        </select>

        <div className="inline-flex bg-bg-secondary border border-white/[0.08] p-1 rounded-xl w-fit">
          {['all', 'active', 'inactive'].map(f => (
            <button
              key={f}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${filter === f ? 'bg-white/[0.1] text-white' : 'text-white/40 hover:text-white'}`}
              onClick={() => setFilter(f)}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Links List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="card py-16 text-center">
            <div className="w-12 h-12 bg-white/[0.04] border border-white/[0.08] rounded-xl flex items-center justify-center mx-auto mb-4 text-white/30">
              <Link2 size={22} />
            </div>
            <h3 className="font-bold text-base text-white mb-1">No links found</h3>
            <p className="text-xs text-white/40">Try adjusting your search or create a new short link.</p>
          </div>
        ) : (
          filtered.map(link => (
            <LinkCard
              key={link._id || link.id}
              link={link}
              onDelete={onDelete}
              onToggle={onToggle}
              onCopy={handleCopy}
              onMove={setSelectedLink}
              onEdit={onEdit}
              onCheckHealth={handleCheckHealth}
              healthStatus={healthMap[link._id || link.id]}
            />
          ))
        )}
      </div>

      {selectedLink && (
        <MoveToBundleModal
          link={selectedLink}
          onClose={() => setSelectedLink(null)}
          onUpdate={() => {
            onRefresh?.();
            api.fetchBundles().then(({ data }) => setBundles(Array.isArray(data) ? data : [])).catch(() => {});
          }}
        />
      )}
    </div>
  );
};

export default Links;
