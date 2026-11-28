import { useState } from 'react';
import { Download, Palette, Check, ChevronDown, Copy, Link2, Sparkles } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import BrandMark from '../components/BrandMark';

const QR_SIZES = [128, 256, 512, 1024];
const QR_STYLES = [
  { id: 'obsidian', label: 'Obsidian', fg: '#f4f4f6', bg: '#09090b' },
  { id: 'emerald', label: 'Emerald', fg: '#34d399', bg: '#09090b' },
  { id: 'sky', label: 'Sky', fg: '#38bdf8', bg: '#09090b' },
  { id: 'print', label: 'Print Light', fg: '#09090b', bg: '#ffffff' },
  { id: 'amber', label: 'Amber', fg: '#fbbf24', bg: '#0e0e12' },
  { id: 'rose', label: 'Rose', fg: '#fb7185', bg: '#0e0e12' },
];

const getQRUrl = (text, size, fg, bg) => {
  const fgHex = fg.replace('#', '');
  const bgHex = bg.replace('#', '');
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}&color=${fgHex}&bgcolor=${bgHex}&qzone=2&format=png`;
};

const QRCode = ({ links }) => {
  const safeLinks = Array.isArray(links) ? links : [];
  const toast = useToast();
  const [selected, setSelected] = useState(safeLinks[0]?._id || safeLinks[0]?.id || '');
  const [size, setSize] = useState(512);
  const [fgColor, setFgColor] = useState(QR_STYLES[1].fg);
  const [bgColor, setBgColor] = useState(QR_STYLES[1].bg);
  const [activePreset, setActivePreset] = useState('emerald');
  const [useCustom, setUseCustom] = useState(safeLinks.length === 0);
  const [customUrl, setCustomUrl] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const link = safeLinks.find(l => (l._id || l.id) === selected) || safeLinks[0];
  const domain = 'kkoneurl.kanniyakumarione.com';
  const qrText = useCustom
    ? (customUrl.trim() || `https://${domain}`)
    : (link?.short_code ? `https://${domain}/${link.short_code}` : `https://${domain}`);
  const qrSrc = getQRUrl(qrText, size, fgColor, bgColor);

  const applyPreset = (preset) => {
    setActivePreset(preset.id);
    setFgColor(preset.fg);
    setBgColor(preset.bg);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(qrText);
    toast('Encoded URL copied!', 'success');
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);
      const res = await fetch(qrSrc);
      if (!res.ok) throw new Error('Failed to generate QR image');
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `kkoneurl-qr-${size}px.png`;
      a.click();
      URL.revokeObjectURL(url);
      toast('QR Code downloaded!', 'success');
    } catch {
      toast('Failed to download QR code', 'error');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-7xl w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-1">QR Studio</h1>
          <p className="text-white/45 text-xs sm:text-sm">Design high-contrast branded QR codes for print and digital.</p>
        </div>
        <span className="badge bg-purple/10 border border-purple/25 text-purple-light text-[11px] w-fit">
          <Sparkles size={12} /> {size}×{size}px PNG
        </span>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="lg:col-span-7 space-y-5 order-2 lg:order-1">
          {/* Destination Source */}
          <div className="card !p-4 sm:!p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Link2 size={15} className="text-purple-light" /> Target Destination
              </h3>
              <div className="grid grid-cols-2 sm:inline-flex p-1 bg-bg-secondary border border-white/[0.08] rounded-xl w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setUseCustom(false)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${!useCustom ? 'bg-white/[0.1] text-white' : 'text-white/45 hover:text-white'}`}
                >
                  My Links
                </button>
                <button
                  type="button"
                  onClick={() => setUseCustom(true)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${useCustom ? 'bg-white/[0.1] text-white' : 'text-white/45 hover:text-white'}`}
                >
                  Custom URL
                </button>
              </div>
            </div>

            {useCustom ? (
              <input
                className="input"
                placeholder="https://example.com/your-destination"
                value={customUrl}
                onChange={e => setCustomUrl(e.target.value)}
              />
            ) : safeLinks.length === 0 ? (
              <div className="p-4 rounded-xl bg-bg-secondary border border-white/[0.06] text-xs text-white/45">
                You have no saved links yet. Switch to <button type="button" onClick={() => setUseCustom(true)} className="text-purple-light font-semibold underline">Custom URL</button> or create a link first.
              </div>
            ) : (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="input flex items-center justify-between text-left"
                >
                  <span className="truncate pr-4 font-medium">{link?.title || link?.short_code || 'Select a link'}</span>
                  <ChevronDown size={16} className={`text-white/40 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
                </button>

                {dropdownOpen && (
                  <div className="absolute top-full left-0 right-0 mt-2 bg-bg-card border border-white/[0.1] rounded-xl shadow-2xl overflow-hidden z-50 py-1.5 max-h-60 overflow-y-auto">
                    {safeLinks.map(l => {
                      const id = l._id || l.id;
                      return (
                        <button
                          key={id}
                          type="button"
                          className={`w-full text-left px-4 py-2.5 text-xs transition-colors hover:bg-white/[0.05] flex flex-col gap-0.5 ${id === (link?._id || link?.id) ? 'bg-purple/10 text-purple-light' : 'text-white/75'}`}
                          onClick={() => {
                            setSelected(id);
                            setDropdownOpen(false);
                          }}
                        >
                          <span className="font-bold truncate">{l.title || l.short_code}</span>
                          <span className="font-mono text-[10px] text-white/40 truncate">/{l.short_code}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Color Presets & Custom Pickers */}
          <div className="card !p-5 space-y-5">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Palette size={15} className="text-purple-light" /> Color Theme
            </h3>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {QR_STYLES.map(s => {
                const isSelected = activePreset === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => applyPreset(s)}
                    className={`relative p-3 rounded-xl border flex flex-col items-center gap-2 transition-all ${
                      isSelected
                        ? 'border-purple-light bg-purple/10'
                        : 'border-white/[0.07] bg-bg-secondary/70 hover:border-white/[0.18]'
                    }`}
                  >
                    <div
                      className="w-8 h-8 rounded-lg border border-white/15 flex items-center justify-center"
                      style={{ backgroundColor: s.bg }}
                    >
                      <div className="w-4 h-4 rounded-sm" style={{ backgroundColor: s.fg }} />
                    </div>
                    <span className="text-[11px] font-semibold text-white/75 truncate w-full text-center">{s.label}</span>
                    {isSelected && (
                      <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-purple-light text-[#04120c] rounded-full flex items-center justify-center">
                        <Check size={10} strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Custom Color Pickers */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-white/[0.06]">
              <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-bg-secondary border border-white/[0.08] cursor-pointer min-w-0">
                <span className="text-xs text-white/60 font-medium">Foreground</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-white/50 uppercase">{fgColor}</span>
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => { setActivePreset('custom'); setFgColor(e.target.value); }}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0 p-0"
                  />
                </div>
              </label>

              <label className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-bg-secondary border border-white/[0.08] cursor-pointer min-w-0">
                <span className="text-xs text-white/60 font-medium">Background</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] font-mono text-white/50 uppercase">{bgColor}</span>
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => { setActivePreset('custom'); setBgColor(e.target.value); }}
                    className="w-6 h-6 rounded cursor-pointer bg-transparent border-0 p-0"
                  />
                </div>
              </label>
            </div>
          </div>

          {/* Export Resolution */}
          <div className="card !p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-bold text-white">Export Resolution</h3>
              <p className="text-xs text-white/40">Higher sizes work best for print posters.</p>
            </div>
            <div className="inline-flex p-1 bg-bg-secondary border border-white/[0.08] rounded-xl w-fit">
              {QR_SIZES.map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-all ${
                    size === s ? 'bg-white/[0.12] text-white' : 'text-white/45 hover:text-white'
                  }`}
                >
                  {s}px
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Preview Card */}
        <div className="lg:col-span-5 order-1 lg:order-2">
          <div className="card !p-0 overflow-hidden">
            {/* Studio Dot-Grid Canvas */}
            <div className="p-8 sm:p-10 bg-[radial-gradient(rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:18px_18px] bg-bg-secondary flex flex-col items-center justify-center gap-5 border-b border-white/[0.06]">
              <div
                className="p-5 rounded-2xl border border-white/[0.1] shadow-[0_20px_50px_rgba(0,0,0,0.6)] transition-colors duration-200"
                style={{ backgroundColor: bgColor }}
              >
                <img
                  src={qrSrc}
                  alt="QR Code Preview"
                  className="w-44 h-44 sm:w-48 sm:h-48 rounded-lg object-contain"
                />
              </div>
              <div className="flex items-center gap-2 text-[11px] font-bold tracking-[0.18em] uppercase text-white/40">
                <BrandMark size={18} />
                <span>kkoneurl</span>
              </div>
            </div>

            {/* Footer Info & Download */}
            <div className="p-5 space-y-4">
              <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-bg-secondary border border-white/[0.07]">
                <span className="text-xs font-mono text-purple-light truncate">{qrText}</span>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="p-1.5 rounded-lg text-white/45 hover:text-white hover:bg-white/[0.06] transition-colors shrink-0"
                  title="Copy URL"
                >
                  <Copy size={14} />
                </button>
              </div>

              <button
                type="button"
                disabled={downloading}
                className={`btn btn-primary w-full !py-3 !rounded-xl ${downloading ? 'opacity-60 cursor-wait' : ''}`}
                onClick={handleDownload}
              >
                <Download size={16} />
                {downloading ? 'Generating PNG...' : `Download ${size}px PNG`}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QRCode;
