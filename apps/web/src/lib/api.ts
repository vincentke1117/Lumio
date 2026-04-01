import { createSupabaseBrowserClient } from '@/lib/supabase';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const DEV_TOKEN_STORAGE_KEY = 'lumio_dev_token';

type RequestOptions = {
  method?: string;
  body?: unknown;
};

async function getAccessToken(): Promise<string | null> {
  const supabase = createSupabaseBrowserClient();
  const { data } = await supabase.auth.getSession();
  if (data.session?.access_token) {
    return data.session.access_token;
  }

  if (typeof window !== 'undefined') {
    return window.localStorage.getItem(DEV_TOKEN_STORAGE_KEY);
  }

  return null;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body } = options;

  const token = await getAccessToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // Auto-refresh on 401
  if (res.status === 401) {
    const supabase = createSupabaseBrowserClient();
    const { data } = await supabase.auth.refreshSession();
    const newToken = data.session?.access_token;

    if (newToken) {
      headers['Authorization'] = `Bearer ${newToken}`;
      const retryRes = await fetch(`${API_BASE}${path}`, {
        method,
        headers,
        body: body ? JSON.stringify(body) : undefined,
      });
      if (retryRes.ok) {
        if (retryRes.status === 204) return undefined as T;
        return retryRes.json();
      }
    }

    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// Auth (proxy through backend)
export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; refreshToken: string; user: { id: string; email: string; name: string } }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  register: (email: string, password: string, name: string) =>
    request<{ token: string; refreshToken: string; user: { id: string; email: string; name: string } }>('/auth/register', {
      method: 'POST',
      body: { email, password, name },
    }),
};

// Slideshows
export const slideshowsApi = {
  list: () =>
    request<Array<{ id: string; title: string; subject: string; grade: string; updatedAt: string }>>('/api/slideshows'),

  get: (id: string) =>
    request<Record<string, unknown>>(`/api/slideshows/${id}`),

  create: (data: unknown) =>
    request<{ id: string }>('/api/slideshows', { method: 'POST', body: data }),

  update: (id: string, data: unknown) =>
    request<{ id: string }>(`/api/slideshows/${id}`, { method: 'PUT', body: data }),

  delete: (id: string) =>
    request<void>(`/api/slideshows/${id}`, { method: 'DELETE' }),

  share: (id: string) =>
    request<{ shortId: string; url: string }>(`/api/slideshows/${id}/share`, { method: 'POST' }),
};

// Generation
export const generateApi = {
  start: (topic: string, subject: string, grade: string) =>
    request<{ jobId: string; status: string }>('/api/generate', {
      method: 'POST',
      body: { topic, subject, grade },
    }),

  status: (jobId: string) =>
    request<{ jobId: string; status: string; result?: unknown; error?: string }>(`/api/generate/${jobId}`),
};
