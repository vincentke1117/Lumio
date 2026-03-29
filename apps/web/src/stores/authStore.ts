'use client';

import { create } from 'zustand';
import { createSupabaseBrowserClient } from '@/lib/supabase';
import { authApi } from '@/lib/api';
import type { User } from '@supabase/supabase-js';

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

  // Listen for auth state changes
  supabase.auth.onAuthStateChange((_event, session) => {
    set({
      user: session?.user ?? null,
      isAuthenticated: !!session?.user,
    });
  });

  const signIn = async (email: string, password: string) => {
    const result = await authApi.login(email, password);
    const { error } = await supabase.auth.setSession({
      access_token: result.token,
      refresh_token: result.refreshToken,
    });
    if (error) throw new Error(error.message);
  };

  const signUp = async (email: string, password: string, name: string) => {
    const result = await authApi.register(email, password, name);
    const { error } = await supabase.auth.setSession({
      access_token: result.token,
      refresh_token: result.refreshToken,
    });
    if (error) throw new Error(error.message);
  };

  const signOut = async () => {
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
      const { data } = await supabase.auth.getSession();
      set({
        user: data.session?.user ?? null,
        isAuthenticated: !!data.session?.user,
      });
    },
  };
});
