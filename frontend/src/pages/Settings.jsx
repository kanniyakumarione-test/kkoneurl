import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { Save, User, Bell, Shield, Trash2, LogOut, AlertTriangle, Eye, EyeOff, Zap, Copy, BarChart3, CreditCard, ArrowUpRight, Gift, Globe, Users, CheckCircle2, Plus } from 'lucide-react';


import { useToast } from '../context/ToastContext';
import { SettingsSkeleton } from '../components/PageLoaders';
import { useAuth } from '../context/AuthContext';
import * as api from '../api';



const SettingsSection = ({ title, icon, children }) => (
  <div className="space-y-4">
    <div className="flex items-center gap-3 text-white/40 uppercase tracking-[0.2em] font-black text-[10px]">
      {icon} <span>{title}</span>
    </div>
    <div className="card space-y-6">
      {children}
    </div>
  </div>
);

const SettingsRow = ({ label, desc, children }) => (
  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
    <div className="flex-1">
      <p className="font-bold text-sm mb-1">{label}</p>
      <p className="text-xs text-white/30">{desc}</p>
    </div>
    <div className="shrink-0">
      {children}
    </div>
  </div>
);

const Settings = () => {
  const toast = useToast();
  const navigate = useNavigate();
  const { logout, refreshProfile, isAdmin } = useAuth();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [passwordForm, setPasswordForm] = useState({ old: '', new: '' });
  const [passwordLock, setPasswordLock] = useState(null);
  const [form, setForm] = useState({
    name: '',
    email: '',
    public: true,
    notifs: true,
    plan: 'free',
    proUntil: null,
    userId: ''
  });
  const [promoCode, setPromoCode] = useState('');
  const [redeeming, setRedeeming] = useState(false);

  // Custom Domains (Pro)
  const [domains, setDomains] = useState([]);
  const [cnameTarget, setCnameTarget] = useState('cname.kkoneurl.kanniyakumarione.com');
  const [newDomain, setNewDomain] = useState('');
  const [domainBusy, setDomainBusy] = useState(false);

  // Team Workspaces (Pro)
  const [teams, setTeams] = useState([]);
  const [newTeamName, setNewTeamName] = useState('');
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState('editor');
  const [teamBusy, setTeamBusy] = useState(false);


  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.getProfile();
        setForm({
          name: data.display_name || '',
          email: data.email || '',
          public: data.settings?.publicProfile ?? true,
          notifs: data.settings?.emailNotifs ?? true,
          apiKey: data.api_key || '',
          plan: data.plan || 'free',
          proUntil: data.pro_until || null,
          userId: data.id || ''
        });


        // 🛡️ Check Password Lock
        const lastChanged = new Date(data.password_last_changed || 0);
        const thirtyDaysInMs = 30 * 24 * 60 * 60 * 1000;
        const now = new Date();
        if (now - lastChanged < thirtyDaysInMs) {
          const days = Math.ceil((thirtyDaysInMs - (now - lastChanged)) / (24 * 60 * 60 * 1000));
          setPasswordLock(days);
        }

        const [domRes, teamRes] = await Promise.allSettled([api.fetchDomains(), api.fetchTeams()]);
        if (domRes.status === 'fulfilled') {
          setDomains(domRes.value.data?.domains || []);
          if (domRes.value.data?.cnameTarget) setCnameTarget(domRes.value.data.cnameTarget);
        }
        if (teamRes.status === 'fulfilled') {
          setTeams(teamRes.value.data?.owned || []);
        }
      } catch {
        toast('Failed to load settings', 'error');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.updateProfile({
        displayName: form.name,
        settings: {
          publicProfile: form.public,
          emailNotifs: form.notifs
        }
      });
      refreshProfile(); // 🔄 Sync globally
      toast('Settings updated successfully! ✨', 'success');
    } catch {
      toast('Failed to update settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await api.deleteAccount();
      toast('Account deleted. We hope to see you again!', 'success');
      logout();
    } catch {
      toast('Failed to delete account', 'error');
    }
  };

  const handleUpdatePassword = async () => {
    if (!passwordForm.old || !passwordForm.new) return toast('Please fill in both fields', 'error');
    try {
      await api.changePassword({ 
        oldPassword: passwordForm.old, 
        newPassword: passwordForm.new 
      });
      toast('Password updated successfully! 🔐', 'success');
      setPasswordForm({ old: '', new: '' });
      setShowPasswordFields(false);
      setShowPassword(false);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to update password';
      toast(msg, 'error');
    }
  };

  const handleRedeemPromo = async () => {
    if (!promoCode) return toast('Please enter a promo code', 'error');
    setRedeeming(true);
    try {
      const { data } = await api.redeemPromoCode(promoCode);
      toast(data.message, 'success');
      setPromoCode('');
      refreshProfile(); // Sync new link limit
    } catch (err) {
      toast(err.response?.data?.message || 'Invalid promo code', 'error');
    } finally {
      setRedeeming(false);
    }
  };

  const handleAddDomain = async () => {
    if (!newDomain.trim()) return toast('Enter a domain name', 'error');
    setDomainBusy(true);
    try {
      const { data } = await api.addDomain(newDomain.trim());
      setDomains(prev => [data, ...prev]);
      setNewDomain('');
      toast('Domain added! Point your CNAME and click Verify.', 'success');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to add domain', 'error');
    } finally {
      setDomainBusy(false);
    }
  };

  const handleVerifyDomain = async (id) => {
    try {
      const { data } = await api.verifyDomain(id);
      setDomains(prev => prev.map(d => (d.id === id ? data : d)));
      toast('Domain verified and active!', 'success');
    } catch (err) {
      toast(err.response?.data?.message || 'DNS verification failed', 'error');
    }
  };

  const handleDeleteDomain = async (id) => {
    try {
      await api.deleteDomain(id);
      setDomains(prev => prev.filter(d => d.id !== id));
      toast('Domain removed', 'info');
    } catch {
      toast('Failed to remove domain', 'error');
    }
  };

  const handleCreateTeam = async () => {
    if (!newTeamName.trim()) return toast('Enter a workspace name', 'error');
    setTeamBusy(true);
    try {
      const { data } = await api.createTeam(newTeamName.trim());
      setTeams(prev => [data, ...prev]);
      setNewTeamName('');
      toast('Team workspace created!', 'success');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to create workspace', 'error');
    } finally {
      setTeamBusy(false);
    }
  };

  const handleInviteMember = async (teamId) => {
    if (!inviteEmail.trim()) return toast('Enter member email', 'error');
    try {
      const { data } = await api.inviteTeamMember(teamId, inviteEmail.trim(), inviteRole);
      setTeams(prev => prev.map(t => (t.id === teamId ? { ...t, team_members: [...(t.team_members || []), data] } : t)));
      setInviteEmail('');
      toast('Team member invited!', 'success');
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to invite member', 'error');
    }
  };

  const handleRemoveMember = async (teamId, memberId) => {
    try {
      await api.removeTeamMember(teamId, memberId);
      setTeams(prev => prev.map(t => (t.id === teamId ? { ...t, team_members: (t.team_members || []).filter(m => m.id !== memberId) } : t)));
      toast('Member removed', 'info');
    } catch {
      toast('Failed to remove member', 'error');
    }
  };

  if (loading) return <SettingsSkeleton />;


  return (
    <div className="max-w-3xl space-y-12 animate-fade-in pb-20">
      <div className="mb-8 flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-black font-display tracking-tight mb-2">Settings</h1>
          <p className="text-white/40 text-sm">Account preferences and security</p>
        </div>
        <button 
          onClick={logout}
          className="p-3 rounded-xl bg-white/5 border border-white/5 text-white/40 hover:text-pink hover:bg-pink/10 hover:border-pink/20 transition-all flex items-center gap-2 text-xs font-bold uppercase tracking-widest"
        >
          <LogOut size={14} /> Logout
        </button>
      </div>

      <SettingsSection title="Profile" icon={<User size={14} />}>
        <SettingsRow label="Display Name" desc="Used on your public bio page">
          <input className="input sm:w-64" value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Display Name" />
        </SettingsRow>
        <div className="h-px w-full bg-white/5" />
        <SettingsRow label="Email Address" desc="For account recovery and alerts">
          <input className="input sm:w-64 opacity-50 cursor-not-allowed" value={form.email} readOnly />
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Preferences" icon={<Bell size={14} />}>
        <SettingsRow label="Email Notifications" desc="Weekly reports and click milestones">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={form.notifs} className="sr-only peer" onChange={() => setForm({...form, notifs: !form.notifs})} />
            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/40 after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple peer-checked:after:bg-white" />
          </label>
        </SettingsRow>
        <div className="h-px w-full bg-white/5" />
        <SettingsRow label="Public Profile" desc="Make your /@username page visible">
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={form.public} className="sr-only peer" onChange={() => setForm({...form, public: !form.public})} />
            <div className="w-11 h-6 bg-white/10 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white/40 after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple peer-checked:after:bg-white" />
          </label>
        </SettingsRow>
      </SettingsSection>

      <SettingsSection title="Promo Codes" icon={<Gift size={14} />}>
        <SettingsRow label="Redeem Code" desc="Enter a referral reward or promotional code to unlock extra links.">
          <div className="flex gap-2">
            <input 
              className="input sm:w-64 font-mono uppercase" 
              value={promoCode} 
              onChange={e => setPromoCode(e.target.value)} 
              placeholder="REF-XXXXXX" 
            />
            <button 
              onClick={handleRedeemPromo}
              disabled={redeeming}
              className="px-6 py-2 rounded-xl bg-purple text-white font-bold text-xs uppercase tracking-widest hover:bg-purple-light transition-all disabled:opacity-50"
            >
              {redeeming ? '...' : 'Redeem'}
            </button>
          </div>
        </SettingsRow>
      </SettingsSection>

      <div id="subscription-section">
        <SettingsSection title="Subscription" icon={<CreditCard size={14} />}>

        <SettingsRow 
          label="Current Plan" 
          desc={form.plan === 'pro' ? (form.proUntil ? `Premium access active until ${new Date(form.proUntil).toLocaleDateString()}` : 'Premium Pro access is active.') : "Upgrade to unlock custom domains, advanced analytics, and more."}
        >
          <div className="flex items-center gap-3">
            <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${form.plan === 'pro' ? 'bg-purple/20 text-purple-light border border-purple/30' : 'bg-white/5 text-white/40 border border-white/5'}`}>
              {form.plan} Plan
            </span>
            {form.plan !== 'pro' && (
              <button 
                onClick={() => navigate('/upgrade')}
                className="btn btn-primary !py-2 !px-6 text-[10px] font-black uppercase tracking-widest flex items-center gap-2"
              >
                Upgrade Now <ArrowUpRight size={14} />
              </button>
            )}


          </div>
        </SettingsRow>
      </SettingsSection>
    </div>



      <SettingsSection title="Developer API" icon={<Zap size={14} />}>
        {form.plan === 'pro' || isAdmin ? (
          <>
            <SettingsRow label="API Key" desc="Use this key to shorten links programmatically">
              <div className="flex items-center gap-2">
                <div className="relative">
                  <input 
                    type={showApiKey ? "text" : "password"} 
                    className="input sm:w-64 font-mono text-[10px] pr-20" 
                    value={form.apiKey || ''} 
                    readOnly 
                    placeholder="Click ⚡ to generate"
                  />
                  <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {form.apiKey && (
                      <button 
                        onClick={() => {
                          navigator.clipboard.writeText(form.apiKey);
                          toast('API Key copied!', 'success');
                        }}
                        className="p-1.5 text-white/20 hover:text-white transition-colors"
                        title="Copy Key"
                      >
                        <Copy size={12} />
                      </button>
                    )}
                    <button 
                      onClick={() => setShowApiKey(!showApiKey)}
                      className="p-1.5 text-white/20 hover:text-white transition-colors"
                    >
                      {showApiKey ? <EyeOff size={14} /> : <Eye size={14} />}
                    </button>
                  </div>
                </div>
                <button 
                  className="p-2.5 rounded-xl bg-purple/10 border border-purple/20 text-purple-light hover:bg-purple/20 transition-all"
                  onClick={async () => {
                    try {
                      const { data } = await api.generateApiKey();
                      setForm(prev => ({...prev, apiKey: data.apiKey}));
                      toast('New API Key generated! 🔑', 'success');
                      setShowApiKey(true);
                    } catch {
                      toast('Failed to generate key', 'error');
                    }
                  }}
                  title="Generate New Key"
                >
                  <Zap size={16} />
                </button>
              </div>
            </SettingsRow>
            
            {form.apiKey && (
              <div className="mt-6 p-6 bg-black/20 border border-white/5 rounded-[2rem] space-y-4 animate-fade-in">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BarChart3 size={16} className="text-purple-light" />
                    <p className="text-xs font-black uppercase tracking-[0.2em]">Quick Start Guide</p>
                  </div>
                  <span className="badge bg-purple/10 text-purple text-[9px]">API v1.0</span>
                </div>
                
                <p className="text-xs text-white/40 leading-relaxed">
                  Use your API key to shorten links programmatically. Send a POST request to the endpoint below with your key in the <code className="text-purple-light font-mono">x-api-key</code> header.
                </p>
    
                <div className="relative group">
                  <pre className="bg-bg-primary p-5 rounded-2xl text-[11px] font-mono text-white/80 overflow-x-auto border border-white/5 shadow-inner leading-relaxed">
                    {`curl -X POST ${api.getBackendRootUrl()}/api/links/api/v1/shorten \\
      -H "x-api-key: ${form.apiKey}" \\
      -H "Content-Type: application/json" \\
      -d '{"originalUrl": "https://example.com"}'`}
                  </pre>
                  <button 
                    onClick={() => {
                      navigator.clipboard.writeText(`curl -X POST ${api.getBackendRootUrl()}/api/links/api/v1/shorten -H "x-api-key: ${form.apiKey}" -H "Content-Type: application/json" -d '{"originalUrl": "https://example.com"}'`);
                      toast('Usage snippet copied! 🚀', 'success');
                    }}
                    className="absolute top-4 right-4 p-2 bg-white/5 rounded-xl opacity-0 group-hover:opacity-100 transition-all hover:bg-white/10 text-white/40 hover:text-white"
                    title="Copy Snippet"
                  >
                    <Copy size={14} />
                  </button>
                </div>

                <div className="pt-4 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold text-white mb-0.5">1-Click Browser Bookmarklet</p>
                    <p className="text-[11px] text-white/40">Drag this button to your bookmarks bar to shorten any webpage in 1 click.</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      ref={el => {
                        if (el) {
                          const code = `javascript:(function(){var k='${form.apiKey}',u='${api.getBackendRootUrl()}/api/links/api/v1/shorten';fetch(u,{method:'POST',headers:{'Content-Type':'application/json','x-api-key':k},body:JSON.stringify({originalUrl:location.href,title:document.title})}).then(r=>r.json()).then(d=>{if(d.short_code){var s=location.origin.includes('localhost')?d.short_code:'https://kkoneurl.kanniyakumarione.com/'+d.short_code;navigator.clipboard?.writeText(s);alert('Shortened & copied: '+s);}else{alert(d.error||'Failed to shorten');}}).catch(()=>alert('Request failed'));})();`;
                          el.setAttribute('href', code);
                        }
                      }}
                      onClick={e => {
                        e.preventDefault();
                        toast('Drag this button to your browser bookmarks bar!', 'info');
                      }}
                      className="btn btn-primary !py-2.5 !px-4 !text-[11px] font-black uppercase tracking-wider cursor-grab active:cursor-grabbing"
                    >
                      Shorten with KKOneURL
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        const code = `javascript:(function(){var k='${form.apiKey}',u='${api.getBackendRootUrl()}/api/links/api/v1/shorten';fetch(u,{method:'POST',headers:{'Content-Type':'application/json','x-api-key':k},body:JSON.stringify({originalUrl:location.href,title:document.title})}).then(r=>r.json()).then(d=>{if(d.short_code){var s='https://kkoneurl.kanniyakumarione.com/'+d.short_code;navigator.clipboard?.writeText(s);alert('Shortened & copied: '+s);}else{alert(d.error||'Failed to shorten');}}).catch(()=>alert('Request failed'));})();`;
                        navigator.clipboard.writeText(code);
                        toast('Bookmarklet code copied!', 'success');
                      }}
                      className="p-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-white/50 hover:text-white transition-colors"
                      title="Copy Bookmarklet Code"
                    >
                      <Copy size={14} />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="p-12 border border-dashed border-white/10 rounded-[2rem] bg-white/[0.01] flex flex-col items-center text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-purple/10 flex items-center justify-center text-purple-light"><Zap size={24} /></div>
            <div>
              <h4 className="font-bold mb-1">Developer API is a Pro Feature</h4>
              <p className="text-xs text-white/30 max-w-xs mx-auto">Automate your link shortening with our powerful API. Upgrade to Pro to generate your unique API key.</p>
            </div>
            <button 
              onClick={() => navigate('/upgrade')}
              className="text-[10px] font-black uppercase tracking-widest text-purple-light hover:text-white transition-all flex items-center gap-2"
            >
              Learn More <ArrowUpRight size={12} />
            </button>
          </div>
        )}
      </SettingsSection>


      {/* Custom Domains (Pro) */}
      <SettingsSection title="Custom Domains" icon={<Globe size={14} />}>
        {form.plan === 'pro' || isAdmin ? (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                className="input flex-1"
                placeholder="go.yourbrand.com"
                value={newDomain}
                onChange={e => setNewDomain(e.target.value)}
              />
              <button
                onClick={handleAddDomain}
                disabled={domainBusy}
                className="btn btn-primary !py-2.5 !px-5 text-xs shrink-0"
              >
                <Plus size={14} /> {domainBusy ? 'Adding...' : 'Connect Domain'}
              </button>
            </div>
            <p className="text-[11px] text-white/40">
              Point a CNAME record to <code className="font-mono text-purple-light">{cnameTarget}</code> before verifying.
            </p>
            {domains.length > 0 && (
              <div className="space-y-2 pt-2">
                {domains.map(d => (
                  <div key={d.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-xl bg-bg-secondary border border-white/[0.07]">
                    <div>
                      <p className="text-sm font-mono font-bold text-white flex items-center gap-2">
                        {d.domain}
                        <span className={`badge text-[10px] ${d.status === 'verified' ? 'bg-purple/15 text-purple-light' : 'bg-orange/15 text-orange'}`}>
                          {d.status === 'verified' ? <><CheckCircle2 size={10} /> Verified</> : 'Pending DNS'}
                        </span>
                      </p>
                      <p className="text-[11px] text-white/35 mt-0.5">TXT fallback: _kkoneurl.{d.domain} = {d.verification_token}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      {d.status !== 'verified' && (
                        <button onClick={() => handleVerifyDomain(d.id)} className="btn btn-secondary !py-1.5 !px-3 text-xs">
                          Verify DNS
                        </button>
                      )}
                      <button onClick={() => handleDeleteDomain(d.id)} className="p-2 rounded-lg text-white/30 hover:text-pink hover:bg-pink/10">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
            <div>
              <p className="font-bold text-sm mb-1">Branded Custom Domains</p>
              <p className="text-xs text-white/40">Serve short links and bio pages on go.yourbrand.com with Pro.</p>
            </div>
            <button onClick={() => navigate('/upgrade')} className="btn btn-primary !py-2 !px-4 text-xs w-fit">
              Upgrade to Pro
            </button>
          </div>
        )}
      </SettingsSection>

      {/* Team Workspaces (Pro) */}
      <SettingsSection title="Team Workspaces" icon={<Users size={14} />}>
        {form.plan === 'pro' || isAdmin ? (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                className="input flex-1"
                placeholder="New workspace name (e.g. Growth Team)"
                value={newTeamName}
                onChange={e => setNewTeamName(e.target.value)}
              />
              <button
                onClick={handleCreateTeam}
                disabled={teamBusy}
                className="btn btn-primary !py-2.5 !px-5 text-xs shrink-0"
              >
                <Plus size={14} /> {teamBusy ? 'Creating...' : 'Create Workspace'}
              </button>
            </div>

            {teams.map(team => (
              <div key={team.id} className="p-4 rounded-xl bg-bg-secondary border border-white/[0.07] space-y-4">
                <div className="flex items-center justify-between">
                  <p className="font-bold text-sm text-white">{team.name}</p>
                  <span className="text-[11px] text-white/40">{(team.team_members || []).length} members</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    className="input flex-1 !py-2 !text-xs"
                    placeholder="teammate@company.com"
                    value={inviteEmail}
                    onChange={e => setInviteEmail(e.target.value)}
                  />
                  <select
                    className="input sm:w-28 !py-2 !text-xs"
                    value={inviteRole}
                    onChange={e => setInviteRole(e.target.value)}
                  >
                    <option value="editor" className="bg-bg-card text-white">Editor</option>
                    <option value="admin" className="bg-bg-card text-white">Admin</option>
                    <option value="viewer" className="bg-bg-card text-white">Viewer</option>
                  </select>
                  <button onClick={() => handleInviteMember(team.id)} className="btn btn-secondary !py-2 !px-4 text-xs shrink-0">
                    Invite
                  </button>
                </div>

                {(team.team_members || []).length > 0 && (
                  <div className="space-y-1.5">
                    {team.team_members.map(m => (
                      <div key={m.id} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.03] text-xs">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="text-white truncate">{m.email}</span>
                          <span className="badge bg-white/[0.06] text-white/55 text-[10px] capitalize">{m.role}</span>
                        </div>
                        <button onClick={() => handleRemoveMember(team.id, m.id)} className="text-white/30 hover:text-pink">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2">
            <div>
              <p className="font-bold text-sm mb-1">Shared Team Workspaces</p>
              <p className="text-xs text-white/40">Invite teammates and manage shared link bundles under a Pro plan.</p>
            </div>
            <button onClick={() => navigate('/upgrade')} className="btn btn-primary !py-2 !px-4 text-xs w-fit">
              Upgrade to Pro
            </button>
          </div>
        )}
      </SettingsSection>

      <SettingsSection title="Security" icon={<Shield size={14} />}>
        {!showPasswordFields ? (
          <div className="py-2">
            {passwordLock ? (
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-white/20">
                <Shield size={14} className="opacity-20" /> Password locked for {passwordLock} more days
              </div>
            ) : (
              <button 
                onClick={() => setShowPasswordFields(true)}
                className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-purple-light hover:text-white transition-colors"
              >
                <Shield size={14} /> Change Account Password
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-white/40">Current Password</label>
                 <input 
                  type="password" 
                  className="input w-full !bg-bg-secondary border-white/10" 
                  value={passwordForm.old} 
                  onChange={e => setPasswordForm({...passwordForm, old: e.target.value})} 
                  placeholder="Your current password"
                 />
              </div>
              <div className="space-y-2">
                 <label className="text-[10px] font-black uppercase tracking-widest text-white/40">New Password</label>
                 <div className="relative">
                   <input 
                    type={showPassword ? "text" : "password"} 
                    className="input w-full pr-12 !bg-bg-secondary border-white/10" 
                    autoComplete="new-password"
                    value={passwordForm.new} 
                    onChange={e => setPasswordForm({...passwordForm, new: e.target.value})} 
                    placeholder="Enter new password"
                   />
                   <button 
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/20 hover:text-white transition-colors"
                   >
                     {showPassword ? <Eye size={16} /> : <Eye size={16} className="opacity-20" />}
                   </button>
                 </div>
              </div>
            </div>
            <div className="flex items-center gap-4 pt-2">
              <button 
                onClick={handleUpdatePassword}
                className="btn btn-primary !py-2.5 !px-8 text-[11px] font-black uppercase tracking-widest shadow-lg shadow-purple/20"
              >
                Update Password
              </button>
              <button 
                onClick={() => {
                  setShowPasswordFields(false);
                  setPasswordForm({ old: '', new: '' });
                }}
                className="text-xs font-bold uppercase tracking-widest text-white/40 hover:text-white transition-colors px-4"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </SettingsSection>

      <div className="flex justify-center pt-8">
        <button 
          className={`btn btn-primary !py-4 !px-12 text-sm uppercase font-black tracking-[0.2em] shadow-xl shadow-purple/20 ${saving ? 'opacity-50' : ''}`} 
          onClick={handleSave}
          disabled={saving}
        >
          <Save size={18} /> {saving ? 'Saving...' : 'Save All Preferences'}
        </button>
      </div>

      <div className="pt-20 border-t border-white/5">
        <h4 className="text-pink text-[10px] font-black uppercase tracking-[0.2em] mb-4">Danger Zone</h4>
        <div className="card border-pink/20 bg-pink/5 flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-8">
          <div>
            <p className="font-bold text-pink text-lg mb-1">Delete Account</p>
            <p className="text-sm text-pink/50">Once deleted, all your short links, analytics, and bio page data will be gone forever. This cannot be undone.</p>
          </div>
          <button 
            onClick={() => setShowDeleteModal(true)}
            className="btn bg-pink text-white !py-3 !px-8 text-xs uppercase font-bold tracking-widest hover:bg-pink/80 transition-colors shadow-lg shadow-pink/10"
          >
            <Trash2 size={16} /> Delete Everything
          </button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm">
          <div className="card max-w-md w-full border-pink/30 animate-scale-in">
            <div className="flex items-center gap-4 text-pink mb-6">
              <div className="p-3 rounded-full bg-pink/10"><AlertTriangle size={32} /></div>
              <h3 className="text-2xl font-black tracking-tight">Are you absolutely sure?</h3>
            </div>
            <p className="text-white/60 mb-4 leading-relaxed">
              This action is permanent. You will lose all your links and analytics data. Type <strong>DELETE</strong> below to confirm.
            </p>
            <input
              type="text"
              className="input w-full mb-6 !bg-bg-secondary border-pink/30"
              placeholder="Type DELETE"
              value={deleteConfirmText}
              onChange={(e) => setDeleteConfirmText(e.target.value)}
            />
            <div className="flex gap-3">
              <button onClick={() => { setShowDeleteModal(false); setDeleteConfirmText(''); }} className="btn btn-secondary flex-1">Cancel</button>
              <button 
                onClick={handleDeleteAccount}
                disabled={deleteConfirmText !== 'DELETE'}
                className={`btn bg-pink text-white flex-1 hover:bg-pink/80 ${deleteConfirmText !== 'DELETE' ? 'opacity-40 cursor-not-allowed' : ''}`}
              >
                Delete Account
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;
