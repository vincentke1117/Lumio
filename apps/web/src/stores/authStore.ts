'use client';

import { create } from 'zustand';
import { createSupabaseBrowserClient } from '@/lib/supabase';
import { authApi } from '@/lib/api';
import type { User } from '@supabase/supabase-js';

const DEV_TOKEN_PREFIX = 'dev-token';
const DEV_TOKEN_STORAGE_KEY = 'lumio_dev_token';
const DEV_USER_STORAGE_KEY = 'lumio_dev_user';
const DEV_AUTH_COOKIE = 'lumio_dev_auth';

type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
  signOut: () => Promise<void>;
  // legacy aliases
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  _init: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()((set) => {
  const supabase = createSupabaseBrowserClient();

  function toDevUser(user: { id?: string; email?: string; name?: string }): User {
    return {
      id: user.id ?? 'dev-user-001',
      email: user.email ?? 'admin@lumio.local',
      user_metadata: { name: user.name ?? '' },
    } as unknown as User;
  }

  function setDevAuth(token: string, user: { id?: string; email?: string; name?: string }) {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(DEV_TOKEN_STORAGE_KEY, token);
      window.localStorage.setItem(DEV_USER_STORAGE_KEY, JSON.stringify(user));
      document.cookie = `${DEV_AUTH_COOKIE}=1; Path=/; Max-Age=2592000; SameSite=Lax`;
    }

    set({
      user: toDevUser(user),
      isAuthenticated: true,
    });
  }

  function readDevAuthFromStorage(): { id?: string; email?: string; name?: string } | null {
    if (typeof window === 'undefined') {
      return null;
    }

    const devToken = window.localStorage.getItem(DEV_TOKEN_STORAGE_KEY);
    if (!devToken?.startsWith(DEV_TOKEN_PREFIX)) {
      return null;
    }

    const rawUser = window.localStorage.getItem(DEV_USER_STORAGE_KEY);
    if (!rawUser) {
      return {};
    }

    try {
      return JSON.parse(rawUser) as { id?: string; email?: string; name?: string };
    } catch {
      return {};
    }
  }

  function clearDevAuth() {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(DEV_TOKEN_STORAGE_KEY);
      window.localStorage.removeItem(DEV_USER_STORAGE_KEY);
      document.cookie = `${DEV_AUTH_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
    }
  }

  // Listen for auth state changes
  supabase.auth.onAuthStateChange((_event, session) => {
    if (!session?.user) {
      const devUser = readDevAuthFromStorage();
      if (devUser) {
        set({
          user: toDevUser(devUser),
          isAuthenticated: true,
        });
        return;
      }
    }

    set({
      user: session?.user ?? null,
      isAuthenticated: !!session?.user,
    });
  });

  const signIn = async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    if (result.token.startsWith(DEV_TOKEN_PREFIX)) {
      setDevAuth(result.token, {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
      });
      return;
    }

    const { error } = await supabase.auth.setSession({
      access_token: result.token,
      refresh_token: result.refreshToken,
    });
    if (error) throw new Error(error.message);
  };

  const signUp = async (email: string, password: string, name: string) => {
    const result = await authApi.register(email, password, name);
    if (result.token.startsWith(DEV_TOKEN_PREFIX)) {
      setDevAuth(result.token, {
        id: result.user.id,
        email: result.user.email,
        name: result.user.name,
      });
      return;
    }

    const { error } = await supabase.auth.setSession({
      access_token: result.token,
      refresh_token: result.refreshToken,
    });
    if (error) throw new Error(error.message);
  };

  const signOut = async () => {
    clearDevAuth();
    await supabase.auth.signOut();
    set({ user: null, isAuthenticated: false });
  };

  return {
    user: null,
    isAuthenticated: false,
    signIn,
    signUp,
    signOut,
    // legacy aliases used by existing pages
    login: signIn,
    register: signUp,
    logout: signOut,
    _init: async () => {
      const devUser = readDevAuthFromStorage();
      if (devUser) {
        set({
          user: toDevUser(devUser),
          isAuthenticated: true,
        });
        return;
      }

      const { data } = await supabase.auth.getSession();
      set({
        user: data.session?.user ?? null,
        isAuthenticated: !!data.session?.user,
      });
    },
  };
});
