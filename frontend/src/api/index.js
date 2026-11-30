import axios from 'axios';

const resolveApiBaseUrl = () => {
  const raw = import.meta.env.VITE_API_URL;
  const fallbackProd = 'https://kkoneurl.kanniyakumarione.com/api';
  const isLocalHost = typeof window !== 'undefined' && /localhost|127\.0\.0\.1/i.test(window.location.hostname);

  if (raw && /^https?:\/\//i.test(raw)) {
    try {
      const parsed = new URL(raw);
      const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';

      // Guard against accidental frontend-host API values in production (e.g. vercel domain).
      if (!isLocalHost && currentHost && parsed.hostname === currentHost) {
        return fallbackProd;
      }

      return raw;
    } catch {
      return fallbackProd;
    }
  }

  // Handle relative values like "/api" that can break on some production hosts.
  if (raw && raw.startsWith('/')) {
    if (isLocalHost) {
      return `http://localhost:5000${raw}`;
    }
    return `https://kkoneurl.kanniyakumarione.com${raw}`;
  }

  if (isLocalHost) {
    return 'http://localhost:5000/api';
  }

  return fallbackProd;
};

export const getBackendRootUrl = () => resolveApiBaseUrl().replace(/\/api\/?$/, '');

const API = axios.create({
  baseURL: resolveApiBaseUrl(),
});

// Automatically attach token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  const refCode = localStorage.getItem('referral_code');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (refCode) {
    config.headers['x-referral-code'] = refCode;
  }
  return config;
});

export const fetchLinks = (teamId) => API.get('/links', { params: teamId ? { teamId } : {} });
export const createLink = (linkData) => API.post('/links/shorten', linkData);
export const updateLink = (id, linkData) => API.patch(`/links/${id}`, linkData);
export const previewLinkTitle = (url) => API.post('/links/preview-title', { url });
export const checkLinkHealth = (id) => API.post(`/links/${id}/check-health`);
export const deleteLink = (id) => API.delete(`/links/${id}`);
export const toggleLinkStatus = (id) => API.patch(`/links/${id}/toggle`);
export const fetchLinkAnalytics = (id) => API.get(`/links/${id}/analytics`);

export const login = (credentials) => API.post('/auth/login', credentials);
export const register = (userData) => API.post('/auth/register', userData);
export const getProfile = () => API.get('/auth/profile');
export const updateProfile = (profileData) => API.put('/auth/profile', profileData);
export const deleteAccount = () => API.delete('/auth/delete-account');
export const fetchPublicProfile = (username) => API.get(`/auth/public/${username}`);
export const changePassword = (passwordData) => API.put('/auth/change-password', passwordData);
export const generateApiKey = () => API.post('/auth/generate-api-key');
export const signupNewsletter = (username, email) => API.post(`/auth/newsletter/${username}/signup`, { email });
export const fetchNewsletterSubscribers = () => API.get('/auth/newsletter/subscribers');
export const trackBioLinkClick = (username, linkId) => API.post(`/auth/public/${username}/click`, { linkId });

export const fetchNotifications = () => API.get('/notifications');
export const deleteNotification = (id) => API.delete(`/notifications/${id}`);

// Bundles
export const fetchBundles = () => API.get('/bundles');
export const createBundle = (data) => API.post('/bundles', data);
export const moveLinkToBundle = (linkId, bundleId) => API.post('/bundles/move', { linkId, bundleId });
export const deleteBundle = (id) => API.delete(`/bundles/${id}`);
export const markNotificationRead = (id) => API.patch(`/notifications/${id}/read`);
export const markAllNotificationsRead = () => API.patch('/notifications/read-all');

export const fetchGlobalStats = () => API.get('/public-stats');

// Admin
export const fetchAdminStats = () => API.get('/admin/stats');
export const fetchAdminUsers = () => API.get('/admin/users');
export const fetchAdminLinks = () => API.get('/admin/links');
export const updateUserPlan = (id, plan) => API.patch(`/admin/users/${id}/plan`, { plan });
export const toggleUserBan = (id) => API.patch(`/admin/users/${id}/ban`);
export const toggleUserVerify = (id) => API.patch(`/admin/users/${id}/verify`);
export const adminDeleteUser = (id) => API.delete(`/admin/users/${id}`);
export const adminDeleteLink = (id) => API.delete(`/admin/links/${id}`);
export const fetchGrowthStats = () => API.get('/admin/growth');
export const getReferralStats = () => API.get('/referrals/stats');
export const claimScratchCard = () => API.post('/referrals/claim');
export const redeemPromoCode = (code) => API.post('/referrals/redeem', { code });

// Payments
export const createRazorpayOrder = (amount, userId) => API.post('/payments/razorpay-order', { amount, userId });
export const verifyRazorpayPayment = (paymentData) => API.post('/payments/razorpay-verify', paymentData);
export const verifyPayPalSubscription = (subscriptionId) => API.post('/payments/paypal-verify', { subscriptionId });

// Custom Domains (Pro)
export const fetchDomains = () => API.get('/domains');
export const addDomain = (domain) => API.post('/domains', { domain });
export const verifyDomain = (id) => API.post(`/domains/${id}/verify`);
export const deleteDomain = (id) => API.delete(`/domains/${id}`);

// Team Workspaces (Pro)
export const fetchTeams = () => API.get('/teams');
export const createTeam = (name) => API.post('/teams', { name });
export const inviteTeamMember = (teamId, email, role) => API.post(`/teams/${teamId}/invite`, { email, role });
export const removeTeamMember = (teamId, memberId) => API.delete(`/teams/${teamId}/members/${memberId}`);

export default API;
