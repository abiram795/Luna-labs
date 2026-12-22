import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  supabaseClient,
  isExternalSupabaseConfigured,
  SupabaseAuthUser,
  getStoredSupabaseSession,
  setStoredSupabaseSession,
} from '../lib/supabase';
import { fetchPlatformBootstrap } from '../lib/api';
import { PlatformBootstrapData } from '../types/platform';

interface PlatformContextValue {
  data: PlatformBootstrapData;
  loading: boolean;
  error: string | null;
  refreshPublicData: () => Promise<void>;
  user: SupabaseAuthUser | null;
  authLoading: boolean;
  getIdToken: () => Promise<string | null>;
  loginWithSupabase: (email: string, password: string) => Promise<void>;
  updateAdminPassword: (currentPassword: string, newPassword: string) => Promise<void>;
  logoutAdmin: () => Promise<void>;
}

const emptyBootstrap: PlatformBootstrapData = {
  settings: null,
  projects: [],
  projectImages: [],
  labDivisions: [],
  experiments: [],
  solutions: [],
  openSourceRepositories: [],
  researchIdeas: [],
  achievements: [],
  articles: [],
};

const PlatformContext = createContext<PlatformContextValue>({
  data: emptyBootstrap,
  loading: true,
  error: null,
  refreshPublicData: async () => {},
  user: null,
  authLoading: true,
  getIdToken: async () => null,
  loginWithSupabase: async () => {},
  updateAdminPassword: async () => {},
  logoutAdmin: async () => {},
});

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PlatformBootstrapData>(emptyBootstrap);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<SupabaseAuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshPublicData = useCallback(async () => {
    setLoading(true);
    try {
      setError(null);
      const json = await fetchPlatformBootstrap();
      setData(json);
    } catch (err: any) {
      console.error('Bootstrap fetch error:', err);
      setError(err.message || 'Unable to connect to database.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  // Restore and verify persistent Supabase session on mount
  useEffect(() => {
    let mounted = true;

    const initAuthSession = async () => {
      try {
        // 1. If external Supabase project is configured, listen to supabase.auth
        if (isExternalSupabaseConfigured && supabaseClient) {
          const { data: sessionData } = await supabaseClient.auth.getSession();
          if (sessionData.session?.access_token) {
            const token = sessionData.session.access_token;
            const verifyRes = await fetch('/api/auth/session', {
              headers: { Authorization: `Bearer ${token}` },
            });
            if (verifyRes.ok) {
              const verified = await verifyRes.json();
              if (mounted) {
                setAccessToken(token);
                setUser(verified.user);
              }
            }
          }
        }

        // 2. Check stored Supabase PostgreSQL session token
        const stored = getStoredSupabaseSession();
        if (stored) {
          const verifyRes = await fetch('/api/auth/session', {
            headers: { Authorization: `Bearer ${stored.accessToken}` },
          });
          if (verifyRes.ok) {
            const verified = await verifyRes.json();
            if (mounted) {
              setAccessToken(stored.accessToken);
              setUser(verified.user);
            }
          } else {
            setStoredSupabaseSession(null);
          }
        }
      } catch {
        setStoredSupabaseSession(null);
      } finally {
        if (mounted) setAuthLoading(false);
      }
    };

    initAuthSession();
    return () => {
      mounted = false;
    };
  }, []);

  const getIdToken = useCallback(async () => {
    if (accessToken) return accessToken;
    const stored = getStoredSupabaseSession();
    return stored?.accessToken || null;
  }, [accessToken]);

  const loginWithSupabase = useCallback(async (email: string, password: string) => {
    // 1. Authenticate via Supabase PostgreSQL Auth API (verifies database profiles table role = 'admin')
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    if (res.ok) {
      const json = await res.json();
      setAccessToken(json.accessToken);
      setUser(json.user);
      setStoredSupabaseSession({
        accessToken: json.accessToken,
        expiresAt: json.expiresAt,
        user: json.user,
        provider: 'supabase-postgres',
      });
      return;
    }

    // 2. Fallback to external Supabase Cloud Auth when configured
    if (isExternalSupabaseConfigured && supabaseClient) {
      const { data: authData, error: authErr } =
        await supabaseClient.auth.signInWithPassword({
          email,
          password,
        });
      if (!authErr && authData.session) {
        const token = authData.session.access_token;
        const verifyRes = await fetch('/api/auth/session', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!verifyRes.ok) {
          await supabaseClient.auth.signOut();
          const errJson = await verifyRes.json();
          throw new Error(errJson.error || 'Unauthorized administrator role.');
        }
        const verified = await verifyRes.json();
        setAccessToken(token);
        setUser(verified.user);
        setStoredSupabaseSession({
          accessToken: token,
          expiresAt: Date.now() + 24 * 3600 * 1000,
          user: verified.user,
          provider: 'supabase-cloud',
        });
        return;
      }
    }

    const errJson = await res.json().catch(() => ({}));
    throw new Error(errJson.error || 'Invalid administrator credentials.');
  }, []);

  const updateAdminPassword = useCallback(
    async (currentPassword: string, newPassword: string) => {
      const token = await getIdToken();
      if (!token) throw new Error('Authentication session required.');

      const activeSession = getStoredSupabaseSession();
      if (
        isExternalSupabaseConfigured &&
        supabaseClient &&
        activeSession?.provider === 'supabase-cloud'
      ) {
        const { error: supErr } = await supabaseClient.auth.updateUser({
          password: newPassword,
        });
        if (supErr) throw new Error(supErr.message);
      }

      const res = await fetch('/api/auth/password', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || 'Failed to update password.');
      }
    },
    [getIdToken]
  );

  const logoutAdmin = useCallback(async () => {
    if (isExternalSupabaseConfigured && supabaseClient) {
      await supabaseClient.auth.signOut();
    }
    setAccessToken(null);
    setUser(null);
    setStoredSupabaseSession(null);
  }, []);

  return (
    <PlatformContext.Provider
      value={{
        data,
        loading,
        error,
        refreshPublicData,
        user,
        authLoading,
        getIdToken,
        loginWithSupabase,
        updateAdminPassword,
        logoutAdmin,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  return useContext(PlatformContext);
}
