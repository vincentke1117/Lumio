import { createSupabaseBrowserClient } from '@/lib/supabase';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const DEV_TOKEN_STORAGE_KEY = 'lumio_dev_token';
const DEV_USER_STORAGE_KEY = 'lumio_dev_user';
const DEV_USERS_STORAGE_KEY = 'lumio_dev_users';
const DEV_SLIDESHOWS_STORAGE_KEY = 'lumio_dev_slideshows';
const DEV_TOKEN_PREFIX = 'dev-token';
const DEV_REFRESH_TOKEN = 'dev-refresh-token';
const DEFAULT_DEV_USER_ID = 'dev-user-001';
const DEFAULT_DEV_USER_EMAIL = 'admin@lumio.local';
const DEFAULT_DEV_USER_NAME = 'Lumio Admin';

type RequestOptions = {
  method?: string;
  body?: unknown;
};

type AuthResult = {
  token: string;
  refreshToken: string;
  user: { id: string; email: string; name: string };
};

type SlideshowSummary = {
  id: string;
  title: string;
  subject: string;
  grade: string;
  updatedAt: string;
};

type SlideshowRow = {
  id: string;
  userId: string;
  title: string;
  subject: string;
  grade: string;
  theme: string;
  version: number;
  sourceDocumentId?: string;
  data: unknown;
  createdAt: string;
  updatedAt: string;
};

type SlideshowShareResult = { shortId: string; url: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function readLocalJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') {
    return fallback;
  }

  const raw = window.localStorage.getItem(key);
  if (!raw) {
    return fallback;
  }

  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeLocalJson(key: string, value: unknown): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.localStorage.setItem(key, JSON.stringify(value));
}

function isNetworkError(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  return /Failed to fetch|fetch failed|NetworkError|Load failed/i.test(error.message);
}

function canUseLocalFallback(): boolean {
  return typeof window !== 'undefined' && process.env.NODE_ENV !== 'production';
}

function currentDevUser(): { id: string; email: string; name: string } {
  const stored = readLocalJson<{ id?: string; email?: string; name?: string } | null>(DEV_USER_STORAGE_KEY, null);
  return {
    id: stored?.id ?? DEFAULT_DEV_USER_ID,
    email: stored?.email ?? DEFAULT_DEV_USER_EMAIL,
    name: stored?.name ?? DEFAULT_DEV_USER_NAME,
  };
}

function toDevAuthResult(user: { id: string; email: string; name: string }): AuthResult {
  return {
    token: DEV_TOKEN_PREFIX,
    refreshToken: DEV_REFRESH_TOKEN,
    user,
  };
}

function parseDocumentPayload(input: unknown): {
  title: string;
  subject: string;
  grade: string;
  theme: string;
  version: number;
  sourceDocumentId?: string;
  data: unknown;
} {
  const payload = isRecord(input) && 'data' in input ? input.data : input;
  if (!isRecord(payload)) {
    throw new Error('Invalid slideshow payload');
  }

  const meta = isRecord(payload.meta) ? payload.meta : {};
  const title = typeof meta.title === 'string' && meta.title.length > 0 ? meta.title : '未命名课件';
  const subject = typeof meta.subject === 'string' && meta.subject.length > 0 ? meta.subject : 'physics';
  const grade = typeof meta.grade === 'string' && meta.grade.length > 0 ? meta.grade : 'senior_1';
  const theme = typeof meta.theme === 'string' && meta.theme.length > 0 ? meta.theme : 'default';
  const version = typeof payload.version === 'number' ? payload.version : 1;
  const sourceDocumentId = typeof payload.id === 'string' && payload.id.length > 0 ? payload.id : undefined;

  return {
    title,
    subject,
    grade,
    theme,
    version,
    sourceDocumentId,
    data: payload,
  };
}

function readDevUsers(): Array<{ id: string; email: string; password: string; name: string }> {
  return readLocalJson<Array<{ id: string; email: string; password: string; name: string }>>(DEV_USERS_STORAGE_KEY, []);
}

function writeDevUsers(users: Array<{ id: string; email: string; password: string; name: string }>): void {
  writeLocalJson(DEV_USERS_STORAGE_KEY, users);
}

function readDevSlideshows(): SlideshowRow[] {
  return readLocalJson<SlideshowRow[]>(DEV_SLIDESHOWS_STORAGE_KEY, []);
}

function writeDevSlideshows(rows: SlideshowRow[]): void {
  writeLocalJson(DEV_SLIDESHOWS_STORAGE_KEY, rows);
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function devRegister(email: string, password: string, name: string): AuthResult {
  const users = readDevUsers();
  const normalized = normalizeEmail(email);
  const existing = users.find((user) => normalizeEmail(user.email) === normalized);

  if (existing) {
    throw new Error('User already registered');
  }

  const user = {
    id: `dev-user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    email,
    password,
    name: name || DEFAULT_DEV_USER_NAME,
  };

  users.push(user);
  writeDevUsers(users);
  return toDevAuthResult({ id: user.id, email: user.email, name: user.name });
}

function devLogin(email: string, password: string): AuthResult {
  const users = readDevUsers();
  const normalized = normalizeEmail(email);
  const existing = users.find((user) => normalizeEmail(user.email) === normalized);

  if (!existing || existing.password !== password) {
    throw new Error('Invalid credentials');
  }

  return toDevAuthResult({
    id: existing.id,
    email: existing.email,
    name: existing.name,
  });
}

function listDevSlideshows(): SlideshowSummary[] {
  const user = currentDevUser();
  const rows = readDevSlideshows()
    .filter((row) => row.userId === user.id)
    .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));

  const seenSeedIds = new Set<string>();
  const dedupedRows = rows.filter((row) => {
    const sourceId =
      row.sourceDocumentId ??
      (isRecord(row.data) && typeof row.data.id === 'string' ? row.data.id : undefined);
    if (!sourceId || !sourceId.startsWith('admin-example-')) {
      return true;
    }
    if (seenSeedIds.has(sourceId)) {
      return false;
    }
    seenSeedIds.add(sourceId);
    return true;
  });

  return dedupedRows.map((row) => ({
    id: row.id,
    title: row.title,
    subject: row.subject,
    grade: row.grade,
    updatedAt: row.updatedAt,
  }));
}

function getDevSlideshow(id: string): SlideshowRow {
  const user = currentDevUser();
  const row = readDevSlideshows().find((item) => item.id === id && item.userId === user.id);
  if (!row) {
    throw new Error('Not found');
  }
  return row;
}

function createDevSlideshow(payload: unknown): SlideshowRow {
  const user = currentDevUser();
  const parsed = parseDocumentPayload(payload);
  const existingSeedRow =
    parsed.sourceDocumentId && parsed.sourceDocumentId.startsWith('admin-example-')
      ? readDevSlideshows().find(
          (row) =>
            row.userId === user.id &&
            (row.sourceDocumentId === parsed.sourceDocumentId ||
              (isRecord(row.data) &&
                typeof row.data.id === 'string' &&
                row.data.id === parsed.sourceDocumentId)),
        )
      : null;

  if (existingSeedRow) {
    return existingSeedRow;
  }

  const now = new Date().toISOString();
  const row: SlideshowRow = {
    id: `ss-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    userId: user.id,
    title: parsed.title,
    subject: parsed.subject,
    grade: parsed.grade,
    theme: parsed.theme,
    version: parsed.version,
    sourceDocumentId: parsed.sourceDocumentId,
    data: parsed.data,
    createdAt: now,
    updatedAt: now,
  };

  const rows = readDevSlideshows();
  rows.unshift(row);
  writeDevSlideshows(rows);
  return row;
}

function updateDevSlideshow(id: string, payload: unknown): SlideshowRow {
  const user = currentDevUser();
  const parsed = parseDocumentPayload(payload);
  const rows = readDevSlideshows();
  const index = rows.findIndex((row) => row.id === id && row.userId === user.id);

  if (index < 0) {
    throw new Error('Not found');
  }

  const existing = rows[index];
  const updated: SlideshowRow = {
    ...existing,
    title: parsed.title,
    subject: parsed.subject,
    grade: parsed.grade,
    theme: parsed.theme,
    version: parsed.version,
    sourceDocumentId: parsed.sourceDocumentId ?? existing.sourceDocumentId,
    data: parsed.data,
    updatedAt: new Date().toISOString(),
  };

  rows[index] = updated;
  writeDevSlideshows(rows);
  return updated;
}

function deleteDevSlideshow(id: string): void {
  const user = currentDevUser();
  const rows = readDevSlideshows();
  const next = rows.filter((row) => !(row.id === id && row.userId === user.id));
  writeDevSlideshows(next);
}

function shareDevSlideshow(id: string): SlideshowShareResult {
  getDevSlideshow(id);
  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';

  return {
    shortId: `local-${id}`,
    url: `${origin}/present/${id}`,
  };
}

async function withDevFallback<T>(remote: () => Promise<T>, local: () => T): Promise<T> {
  try {
    return await remote();
  } catch (error) {
    if (canUseLocalFallback() && isNetworkError(error)) {
      return local();
    }
    throw error;
  }
}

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
    withDevFallback(
      () =>
        request<AuthResult>('/auth/login', {
          method: 'POST',
          body: { email, password },
        }),
      () => devLogin(email, password),
    ),

  register: (email: string, password: string, name: string) =>
    withDevFallback(
      () =>
        request<AuthResult>('/auth/register', {
          method: 'POST',
          body: { email, password, name },
        }),
      () => devRegister(email, password, name),
    ),
};

// Slideshows
export const slideshowsApi = {
  list: () =>
    withDevFallback(
      () => request<SlideshowSummary[]>('/api/slideshows'),
      () => listDevSlideshows(),
    ),

  get: (id: string) =>
    withDevFallback(
      () => request<Record<string, unknown>>(`/api/slideshows/${id}`),
      () => getDevSlideshow(id),
    ),

  create: (data: unknown) =>
    withDevFallback(
      () => request<{ id: string }>('/api/slideshows', { method: 'POST', body: data }),
      () => createDevSlideshow(data),
    ),

  update: (id: string, data: unknown) =>
    withDevFallback(
      () => request<{ id: string }>(`/api/slideshows/${id}`, { method: 'PUT', body: data }),
      () => updateDevSlideshow(id, data),
    ),

  delete: (id: string) =>
    withDevFallback(
      () => request<void>(`/api/slideshows/${id}`, { method: 'DELETE' }),
      () => deleteDevSlideshow(id),
    ),

  share: (id: string) =>
    withDevFallback(
      () => request<SlideshowShareResult>(`/api/slideshows/${id}/share`, { method: 'POST' }),
      () => shareDevSlideshow(id),
    ),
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
