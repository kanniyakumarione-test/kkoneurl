import { createContext, useContext, useState, useEffect } from 'react';
import { auth, googleProvider } from '../lib/firebase';
import { signInWithPopup, signInWithRedirect, signOut, onIdTokenChanged, getRedirectResult } from 'firebase/auth';
import * as api from '../api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null); // 👤 Synced Profile
  const [loading, setLoading] = useState(true);

  const loadProfile = async () => {
    try {
      const { data } = await api.getProfile();
      setProfile({
        id: data.id,
        email: data.email,
        displayName: data.display_name,
        username: data.username,
        avatar: data.avatar,
        bio: data.bio,
        settings: data.settings,
        plan: data.plan || 'free',
        proUntil: data.pro_until,
        linkLimit: data.link_limit || 100,
        isAdmin: data.is_admin === true

      });
    } catch (err) {
      console.error('AuthContext: Failed to load profile', err);
    }
  };

  useEffect(() => {
    getRedirectResult(auth).catch((error) => {
      console.error('Redirect Sign-In Error:', error.code, error.message);
    });

    let lastLoadedUid = null;
    const unsubscribe = onIdTokenChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        setUser(firebaseUser);
        const token = await firebaseUser.getIdToken();
        localStorage.setItem('token', token);
        if (lastLoadedUid !== firebaseUser.uid) {
          lastLoadedUid = firebaseUser.uid;
          await loadProfile();
        }
      } else {
        lastLoadedUid = null;
        setUser(null);
        setProfile(null);
        localStorage.removeItem('token');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      if (error?.code === 'auth/popup-blocked' || error?.code === 'auth/cancelled-popup-request') {
        await signInWithRedirect(auth, googleProvider);
        return;
      }
      throw error;
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const refreshProfile = () => loadProfile();
  const isAdmin = profile?.isAdmin === true;
  
  // 🛡️ Subscription Expiry Check (3 days before)
  const isExpiringSoon = () => {
    if (profile?.plan !== 'pro' || !profile?.proUntil) return false;
    const expiry = new Date(profile.proUntil);
    const now = new Date();
    const threeDaysInMs = 3 * 24 * 60 * 60 * 1000;
    return (expiry - now) > 0 && (expiry - now) < threeDaysInMs;
  };


  return (
    <AuthContext.Provider value={{ user, profile, loginWithGoogle, logout, loading, refreshProfile, isAdmin, isExpiringSoon: isExpiringSoon() }}>

      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
