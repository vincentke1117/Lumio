const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

type RequestOptions = {
  method?: string;
  body?: unknown;
  token?: string;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token } = options;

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

  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// Auth
export const authApi = {
  login: (email: string, password: string) =>
    request<{ token: string; user: { id: string; email: string; name: string } }>('/auth/login', {
      method: 'POST',
      body: { email, password },
    }),

  register: (email: string, password: string, name: string) =>
    request<{ token: string; user: { id: string; email: string; name: string } }>('/auth/register', {
      method: 'POST',
      body: { email, password, name },
    }),
};

// Slideshows
export const slideshowsApi = {
  list: (token: string) =>
    request<Array<{ id: string; title: string; subject: string; grade: string; updatedAt: string }>>('/api/slideshows', { token }),

  get: (id: string, token: string) =>
    request<Record<string, unknown>>(`/api/slideshows/${id}`, { token }),

  create: (data: unknown, token: string) =>
    request<{ id: string }>('/api/slideshows', { method: 'POST', body: data, token }),

  update: (id: string, data: unknown, token: string) =>
    request<{ id: string }>(`/api/slideshows/${id}`, { method: 'PUT', body: data, token }),

  delete: (id: string, token: string) =>
    request<void>(`/api/slideshows/${id}`, { method: 'DELETE', token }),

  share: (id: string, token: string) =>
    request<{ shortId: string; url: string }>(`/api/slideshows/${id}/share`, { method: 'POST', token }),
};

// Generation
export const generateApi = {
  start: (topic: string, subject: string, grade: string, token: string) =>
    request<{ jobId: string; status: string }>('/api/generate', {
      method: 'POST',
      body: { topic, subject, grade },
      token,
    }),

  status: (jobId: string, token: string) =>
    request<{ jobId: string; status: string; result?: unknown; error?: string }>(`/api/generate/${jobId}`, { token }),
};
