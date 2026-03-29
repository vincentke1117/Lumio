import { vi } from 'vitest';

// ─── Mock @prisma/client ───────────────────────────────────────────────────
const mockUsers = new Map<string, any>();
const mockSlideshows = new Map<string, any>();
const mockJobs = new Map<string, any>();
const mockShareLinks = new Map<string, any>();

vi.mock('@prisma/client', () => {
  const PrismaClient = vi.fn(() => ({
    user: {
      create: vi.fn(({ data }: any) => {
        const user = { id: `user-${Date.now()}`, name: null, avatar: null, ...data, createdAt: new Date(), updatedAt: new Date() };
        if (data.email) mockUsers.set(data.email, user);
        if (data.phone) mockUsers.set(data.phone, user);
        return user;
      }),
      findFirst: vi.fn(({ where }: any) => {
        if (where.email) return mockUsers.get(where.email) ?? null;
        if (where.phone) return mockUsers.get(where.phone) ?? null;
        return null;
      }),
      findMany: vi.fn(() => []),
      findUnique: vi.fn(({ where }: any) => mockUsers.get(where.id) ?? null),
    },
    slideshow: {
      create: vi.fn(({ data }: any) => {
        const ss = { id: `ss-${Date.now()}`, ...data, createdAt: new Date(), updatedAt: new Date() };
        mockSlideshows.set(ss.id, ss);
        return ss;
      }),
      findMany: vi.fn(({ where }: any) => Array.from(mockSlideshows.values()).filter(s => s.userId === where?.userId)),
      findUnique: vi.fn(({ where }: any) => mockSlideshows.get(where.id) ?? null),
      update: vi.fn(({ where, data }: any) => {
        const ss = { ...mockSlideshows.get(where.id), ...data, updatedAt: new Date() };
        mockSlideshows.set(where.id, ss);
        return ss;
      }),
      delete: vi.fn(({ where }: any) => {
        const ss = mockSlideshows.get(where.id);
        mockSlideshows.delete(where.id);
        return ss;
      }),
    },
    generateJob: {
      create: vi.fn(({ data }: any) => {
        const job = { id: `job-${Date.now()}`, ...data, result: null, error: null, createdAt: new Date(), updatedAt: new Date() };
        mockJobs.set(job.id, job);
        return job;
      }),
      findUnique: vi.fn(({ where }: any) => mockJobs.get(where.id) ?? null),
      update: vi.fn(({ where, data }: any) => {
        const job = { ...mockJobs.get(where.id), ...data, updatedAt: new Date() };
        mockJobs.set(where.id, job);
        return job;
      }),
    },
    shareLink: {
      create: vi.fn(({ data }: any) => {
        const link = { id: `link-${Date.now()}`, ...data, createdAt: new Date() };
        mockShareLinks.set(link.shortId, link);
        return link;
      }),
      findUnique: vi.fn(({ where, include }: any) => {
        const link = mockShareLinks.get(where.shortId) ?? null;
        if (link && include?.slideshow) return { ...link, slideshow: mockSlideshows.get(link.slideshowId) };
        return link;
      }),
    },
    $queryRaw: vi.fn(() => Promise.resolve([{ ok: 1 }])),
    $disconnect: vi.fn(),
  }));
  return { PrismaClient };
});

// ─── Mock @supabase/supabase-js ────────────────────────────────────────────
const mockRegisteredUsers = new Map<string, string>(); // email → password
const mockSupabaseSlideshows = new Map<string, any>();

function applyFilters(rows: any[], filters: Array<{ field: string; value: any }>) {
  return rows.filter((row) => filters.every((f) => row?.[f.field] === f.value));
}

const mockSupabase = {
  from: vi.fn(() => ({
    select: vi.fn(() => {
      const filters: Array<{ field: string; value: any }> = [];
      const query = {
        eq: vi.fn((field: string, value: any) => {
          filters.push({ field, value });
          return query;
        }),
        order: vi.fn(() => {
          const rows = applyFilters(Array.from(mockSupabaseSlideshows.values()), filters);
          return Promise.resolve({ data: rows, error: null });
        }),
        single: vi.fn(() => {
          const rows = applyFilters(Array.from(mockSupabaseSlideshows.values()), filters);
          const row = rows[0] ?? null;
          return Promise.resolve({ data: row, error: row ? null : { message: 'Not found' } });
        }),
      };
      return query;
    }),
    insert: vi.fn((payload: any) => ({
      select: vi.fn(() => ({
        single: vi.fn(() => {
          const row = { id: `ss-${Date.now()}`, ...payload };
          mockSupabaseSlideshows.set(row.id, row);
          return Promise.resolve({ data: row, error: null });
        }),
      })),
    })),
    update: vi.fn((payload: any) => ({
      eq: vi.fn((field: string, value: any) => ({
        select: vi.fn(() => ({
          single: vi.fn(() => {
            const rows = applyFilters(Array.from(mockSupabaseSlideshows.values()), [{ field, value }]);
            const row = rows[0] ?? null;
            if (!row) return Promise.resolve({ data: null, error: { message: 'Not found' } });
            const updated = { ...row, ...payload };
            mockSupabaseSlideshows.set(updated.id, updated);
            return Promise.resolve({ data: updated, error: null });
          }),
        })),
      })),
    })),
    delete: vi.fn(() => ({
      eq: vi.fn((field: string, value: any) => {
        const rows = applyFilters(Array.from(mockSupabaseSlideshows.values()), [{ field, value }]);
        rows.forEach((row) => mockSupabaseSlideshows.delete(row.id));
        return Promise.resolve({ error: null });
      }),
    })),
  })),
  auth: {
    admin: {
      createUser: vi.fn(({ email, password, user_metadata }: any) => {
        mockRegisteredUsers.set(email, password);
        return Promise.resolve({ data: { user: { id: `uid-${Date.now()}`, email, user_metadata } }, error: null });
      }),
    },
    signInWithPassword: vi.fn(({ email, password }: any) => {
      if (!mockRegisteredUsers.has(email)) {
        return Promise.resolve({ data: { session: null, user: null }, error: { message: 'Invalid credentials' } });
      }
      return Promise.resolve({
        data: {
          session: { access_token: 'mock-access-token' },
          user: { id: 'mock-user-id', email },
        },
        error: null,
      });
    }),
  },
  storage: {
    from: vi.fn(() => ({
      upload: vi.fn(() => Promise.resolve({ error: null })),
      getPublicUrl: vi.fn((path: string) => ({ data: { publicUrl: `https://storage.example.com/${path}` } })),
    })),
  },
};

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => mockSupabase),
}));

// ─── Mock bullmq ───────────────────────────────────────────────────────────
vi.mock('bullmq', () => ({
  Queue: vi.fn(() => ({
    add: vi.fn(() => Promise.resolve({ id: 'bull-job-1' })),
    close: vi.fn(),
  })),
  Worker: vi.fn(() => ({ close: vi.fn() })),
}));

// ─── Mock ioredis ──────────────────────────────────────────────────────────
vi.mock('ioredis', () => ({
  default: vi.fn(() => ({ on: vi.fn(), quit: vi.fn() })),
}));

// ─── Mock @anthropic-ai/sdk ────────────────────────────────────────────────
vi.mock('@anthropic-ai/sdk', () => ({
  default: vi.fn(() => ({
    messages: {
      create: vi.fn(() => Promise.resolve({
        content: [{
          type: 'text',
          text: JSON.stringify({
            id: 'gen-1',
            meta: { title: 'Test', subject: 'physics', grade: 'senior_1', theme: 'default', createdAt: '', updatedAt: '' },
            slides: [{
              id: 's1', layout: 'full',
              elements: [{ id: 'e1', type: 'heading', content: 'Test', style: {} }],
              steps: [0], transition: 'fade',
            }],
            version: 1,
          }),
        }],
      })),
    },
  })),
}));

// ─── Mock @lumio/animations ────────────────────────────────────────────────
vi.mock('@lumio/animations', () => ({
  defaultRegistry: {
    getCatalog: vi.fn(() => [
      { name: 'SimpleHarmonic', subject: 'physics', renderer: 'svg', keywords: ['简谐运动'], description: '简谐运动' },
    ]),
  },
}));

// ─── Mock nanoid ───────────────────────────────────────────────────────────
vi.mock('nanoid', () => ({
  nanoid: vi.fn(() => 'abc12345'),
}));
