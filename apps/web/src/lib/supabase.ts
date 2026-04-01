'use client';

import { createBrowserClient } from '@supabase/ssr';

const FALLBACK_SUPABASE_URL = 'http://localhost:54321';
const FALLBACK_SUPABASE_ANON_KEY = 'lumio-dev-anon-key';

function resolveSupabaseConfig() {
  return {
    url: process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || FALLBACK_SUPABASE_ANON_KEY,
  };
}

export function createSupabaseBrowserClient() {
  const { url, anonKey } = resolveSupabaseConfig();
  return createBrowserClient(url, anonKey);
}
