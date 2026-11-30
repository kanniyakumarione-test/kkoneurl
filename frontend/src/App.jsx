import { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { INITIAL_BIO_PAGE } from './store/linksStore';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import Landing from './pages/Landing';
import Dashboard from './pages/Dashboard';
import Links from './pages/Links';
import Auth from './pages/Auth';
import PasswordGate from './pages/PasswordGate';
import PublicBio from './pages/PublicBio';
import RedirectHandler from './pages/RedirectHandler';
import NotFound from './pages/NotFound';
import CreateLinkModal from './components/CreateLinkModal';
import BatchShortenerModal from './components/BatchShortenerModal';
import ProLimitModal from './components/ProLimitModal';

import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import * as api from './api';
import { useToast } from './context/ToastContext';
import { AuthLoader } from './components/PageLoaders';

const Analytics = lazy(() => import('./pages/Analytics'));
const QRCode = lazy(() => import('./pages/QRCode'));
const BioPage = lazy(() => import('./pages/BioPage'));
const Settings = lazy(() => import('./pages/Settings'));
const Upgrade = lazy(() => import('./pages/Upgrade'));
const AdminPanel = lazy(() => import('./pages/AdminPanel'));
const AdminUserDetail = lazy(() => import('./pages/AdminUserDetail'));
const ApiDocs = lazy(() => import('./pages/ApiDocs'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <AuthLoader label="Loading workspace" />;
  return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { user, loading, isAdmin, profile } = useAuth();
  if (loading) return <AuthLoader label="Verifying session" />;
  if (!user) return <Navigate to="/login" />;
  if (!profile) return <AuthLoader label="Checking admin access" />;
  return isAdmin ? children : <Navigate to="/dashboard" replace />;
};

const AppLayout = ({ children, onShorten, links, activeTeamId, onTeamChange }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-bg-primary font-sans text-[#f0f0ff]">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} links={links} activeTeamId={activeTeamId} onTeamChange={onTeamChange} />
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <Topbar
          onMenuClick={() => setSidebarOpen(true)}
          onShorten={onShorten}
        />
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 scroll-smooth">
          {children}
        </main>
      </div>
    </div>
  );
};

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, isAdmin } = useAuth();
  const toast = useToast();
  const [links, setLinks] = useState([]);
  const [activeTeamId, setActiveTeamId] = useState('');
  const [bioPage, setBioPage] = useState(INITIAL_BIO_PAGE);
  const [showCreate, setShowCreate] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [showBatch, setShowBatch] = useState(false);
  const [initialUrl, setInitialUrl] = useState('');
  const [showLimitModal, setShowLimitModal] = useState(false);

  useKeyboardShortcuts({
    'cmd+k': () => navigate('/links'),
    'n': () => { setEditingLink(null); setShowCreate(true); },
    'b': () => {
      if (profile?.plan === 'pro' || isAdmin) {
        setShowBatch(true);
      } else {
        setShowLimitModal(true);
      }
    }
  });

  useEffect(() => {
    if (user && location.pathname === '/login') {
      navigate('/dashboard', { replace: true });
    }
  }, [user, location.pathname, navigate]);

  useEffect(() => {
    if (location.state?.pendingUrl && user) {
      const pending = location.state.pendingUrl;
      window.history.replaceState({}, document.title);
      queueMicrotask(() => {
        setEditingLink(null);
        setInitialUrl(pending);
        setShowCreate(true);
      });
    }
  }, [location, user]);

  const refreshLinks = async () => {
    if (!user) {
      setLinks([]);
      return;
    }
    try {
      const { data } = await api.fetchLinks(activeTeamId || undefined);
      setLinks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Failed to fetch links:', err);
      setLinks([]);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!user) {
        if (!cancelled) setLinks([]);
        return;
      }
      try {
        const { data } = await api.fetchLinks(activeTeamId || undefined);
        if (!cancelled) setLinks(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('Failed to fetch links:', err);
        if (!cancelled) setLinks([]);
      }
    })();
    return () => { cancelled = true; };
  }, [user, activeTeamId]);

  const addLink = async (newLinkData) => {
    try {
      const { data } = await api.createLink({
        ...newLinkData,
        ...(activeTeamId ? { teamId: activeTeamId } : {}),
      });
      setLinks(prev => [data, ...(Array.isArray(prev) ? prev : [])]);
      toast('Link created successfully!', 'success');
      return data;
    } catch (err) {
      if (err.response?.status === 403 && err.response?.data?.message?.toLowerCase().includes('limit')) {
        setShowCreate(false);
        setShowBatch(false);
        setShowLimitModal(true);
      } else {
        toast(err.response?.data?.message || 'Failed to create link', 'error');
      }
      throw err;
    }
  };

  const editLink = async (id, updatedData) => {
    try {
      const { data } = await api.updateLink(id, updatedData);
      setLinks(prev => (Array.isArray(prev) ? prev : []).map(l => (l._id || l.id) === id ? data : l));
      toast('Link updated!', 'success');
      return data;
    } catch (err) {
      toast(err.response?.data?.message || 'Failed to update link', 'error');
      throw err;
    }
  };

  const deleteLink = async (id) => {
    try {
      await api.deleteLink(id);
      setLinks(prev => (Array.isArray(prev) ? prev : []).filter(l => (l._id || l.id) !== id));
      toast('Link deleted', 'info');
    } catch {
      toast('Delete failed', 'error');
    }
  };

  const toggleLink = async (id) => {
    try {
      const { data } = await api.toggleLinkStatus(id);
      setLinks(prev => (Array.isArray(prev) ? prev : []).map(l => (l._id || l.id) === id ? data : l));
    } catch {
      toast('Toggle failed', 'error');
    }
  };

  const openCreateModal = () => {
    setEditingLink(null);
    setInitialUrl('');
    setShowCreate(true);
  };

  const openEditModal = (link) => {
    setEditingLink(link);
    setInitialUrl('');
    setShowCreate(true);
  };

  return (
    <Suspense fallback={<AuthLoader label="Loading page" />}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Auth />} />
        <Route path="/register" element={<Navigate to={`/login${location.search}`} replace />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/api-docs" element={<ApiDocs />} />
        <Route path="/404" element={<NotFound />} />

        <Route path="/dashboard" element={
          <PrivateRoute>
            <AppLayout onShorten={openCreateModal} links={links} activeTeamId={activeTeamId} onTeamChange={setActiveTeamId}>
              <Dashboard links={links} />
            </AppLayout>
          </PrivateRoute>
        } />

        <Route path="/links" element={
          <PrivateRoute>
            <AppLayout onShorten={openCreateModal} links={links} activeTeamId={activeTeamId} onTeamChange={setActiveTeamId}>
              <Links
                links={links}
                onDelete={deleteLink}
                onToggle={toggleLink}
                onAdd={openCreateModal}
                onEdit={openEditModal}
                onRefresh={refreshLinks}
              />
            </AppLayout>
          </PrivateRoute>
        } />

        <Route path="/analytics" element={
          <PrivateRoute>
            <AppLayout onShorten={openCreateModal} links={links} activeTeamId={activeTeamId} onTeamChange={setActiveTeamId}>
              <Analytics links={links} />
            </AppLayout>
          </PrivateRoute>
        } />

        <Route path="/qr" element={
          <PrivateRoute>
            <AppLayout onShorten={openCreateModal} links={links} activeTeamId={activeTeamId} onTeamChange={setActiveTeamId}>
              <QRCode links={links} />
            </AppLayout>
          </PrivateRoute>
        } />

        <Route path="/bio" element={
          <PrivateRoute>
            <AppLayout onShorten={openCreateModal} links={links} activeTeamId={activeTeamId} onTeamChange={setActiveTeamId}>
              <BioPage bioPage={bioPage} setBioPage={setBioPage} />
            </AppLayout>
          </PrivateRoute>
        } />

        <Route path="/settings" element={
          <PrivateRoute>
            <AppLayout onShorten={openCreateModal} links={links} activeTeamId={activeTeamId} onTeamChange={setActiveTeamId}>
              <Settings />
            </AppLayout>
          </PrivateRoute>
        } />

        <Route path="/upgrade" element={
          <PrivateRoute>
            <AppLayout onShorten={openCreateModal} links={links} activeTeamId={activeTeamId} onTeamChange={setActiveTeamId}>
              <Upgrade />
            </AppLayout>
          </PrivateRoute>
        } />

        <Route path="/admin" element={
          <AdminRoute>
            <AppLayout onShorten={openCreateModal} links={links} activeTeamId={activeTeamId} onTeamChange={setActiveTeamId}>
              <AdminPanel links={links} />
            </AppLayout>
          </AdminRoute>
        } />

        <Route path="/admin/user/:id" element={
          <AdminRoute>
            <AppLayout onShorten={openCreateModal} links={links} activeTeamId={activeTeamId} onTeamChange={setActiveTeamId}>
              <AdminUserDetail />
            </AppLayout>
          </AdminRoute>
        } />

        <Route path="/p/:code" element={<PasswordGate />} />
        <Route path="/@/:username" element={<PublicBio />} />
        <Route path="/@:username" element={<PublicBio />} />
        <Route path="/:code" element={<RedirectHandler />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {showCreate && (
        <CreateLinkModal
          onClose={() => { setShowCreate(false); setEditingLink(null); }}
          onAdd={addLink}
          onUpdate={editLink}
          editingLink={editingLink}
          initialUrl={initialUrl}
        />
      )}

      {showBatch && (
        <BatchShortenerModal
          onClose={() => setShowBatch(false)}
          onAddBatch={addLink}
        />
      )}

      {showLimitModal && (
        <ProLimitModal
          onClose={() => setShowLimitModal(false)}
        />
      )}
    </Suspense>
  );
}

export default App;
