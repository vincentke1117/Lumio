import fp from 'fastify-plugin';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

type InMemoryUser = { id: string; email: string; password: string; name?: string };
type InMemorySlideshow = Record<string, any>;

type Filter = { field: string; value: unknown };

type InMemoryState = {
  usersByEmail: Map<string, InMemoryUser>;
  slideshows: Map<string, InMemorySlideshow>;
};

function applyFilters(rows: InMemorySlideshow[], filters: Filter[]) {
  return rows.filter((row) => filters.every((filter) => row?.[filter.field] === filter.value));
}

function createInMemorySupabaseClient(state: InMemoryState) {
  const token = 'dev-token';

  return {
    from: (table: string) => {
      if (table !== 'Slideshow') {
        return {
          select: () => ({
            eq: () => Promise.resolve({ data: [], error: { message: `Unsupported table: ${table}` } }),
          }),
        };
      }

      const filters: Filter[] = [];
      const queryRows = () => applyFilters(Array.from(state.slideshows.values()), filters);

      return {
        select: () => {
          const query = {
            eq: (field: string, value: unknown) => {
              filters.push({ field, value });
              return query;
            },
            order: (field: string, options?: { ascending?: boolean }) => {
              const ascending = options?.ascending ?? true;
              const data = [...queryRows()].sort((left, right) => {
                const a = left?.[field];
                const b = right?.[field];
                if (a === b) return 0;
                if (a === undefined) return 1;
                if (b === undefined) return -1;
                if (a < b) return ascending ? -1 : 1;
                return ascending ? 1 : -1;
              });
              return Promise.resolve({ data, error: null });
            },
            single: () => {
              const row = queryRows()[0] ?? null;
              return Promise.resolve({
                data: row,
                error: row ? null : { message: 'Not found' },
              });
            },
          };
          return query;
        },
        insert: (payload: Record<string, unknown> | Array<Record<string, unknown>>) => ({
          select: () => ({
            single: () => {
              const rowPayload = Array.isArray(payload) ? payload[0] : payload;
              const id = (rowPayload?.id as string | undefined) ?? `ss-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
              const now = new Date().toISOString();
              const row = {
                ...rowPayload,
                id,
                createdAt: rowPayload?.createdAt ?? now,
                updatedAt: rowPayload?.updatedAt ?? now,
              };
              state.slideshows.set(id, row);
              return Promise.resolve({ data: row, error: null });
            },
          }),
        }),
        update: (payload: Record<string, unknown>) => ({
          eq: (field: string, value: unknown) => ({
            select: () => ({
              single: () => {
                const row = Array.from(state.slideshows.values()).find((entry) => entry?.[field] === value);
                if (!row) {
                  return Promise.resolve({ data: null, error: { message: 'Not found' } });
                }
                const updated = {
                  ...row,
                  ...payload,
                  updatedAt: new Date().toISOString(),
                };
                state.slideshows.set(updated.id, updated);
                return Promise.resolve({ data: updated, error: null });
              },
            }),
          }),
        }),
        delete: () => ({
          eq: (field: string, value: unknown) => {
            const rows = Array.from(state.slideshows.values()).filter((entry) => entry?.[field] === value);
            rows.forEach((row) => state.slideshows.delete(row.id));
            return Promise.resolve({ error: null });
          },
        }),
      };
    },
    auth: {
      admin: {
        createUser: async (input: { email: string; password: string; user_metadata?: { name?: string } }) => {
          const existing = state.usersByEmail.get(input.email);
          if (existing) {
            return {
              data: { user: null },
              error: { message: 'User already registered' },
            };
          }

          const user: InMemoryUser = {
            id: `uid-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            email: input.email,
            password: input.password,
            name: input.user_metadata?.name,
          };
          state.usersByEmail.set(input.email, user);

          return {
            data: {
              user: {
                id: user.id,
                email: user.email,
                user_metadata: { name: user.name ?? '' },
              },
            },
            error: null,
          };
        },
      },
      signInWithPassword: async (input: { email: string; password: string }) => {
        const user = state.usersByEmail.get(input.email);
        if (!user || user.password !== input.password) {
          return {
            data: { session: null, user: null },
            error: { message: 'Invalid credentials' },
          };
        }

        return {
          data: {
            session: {
              access_token: token,
              refresh_token: 'dev-refresh-token',
            },
            user: {
              id: user.id,
              email: user.email,
              user_metadata: { name: user.name ?? '' },
            },
          },
          error: null,
        };
      },
    },
  };
}

export default fp(async (app) => {
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const isProduction = process.env.NODE_ENV === 'production';

  const hasSupabaseConfig = Boolean(supabaseUrl && serviceRoleKey && anonKey);

  if (hasSupabaseConfig) {
    const adminClient = createClient(supabaseUrl!, serviceRoleKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const anonClient = createClient(supabaseUrl!, anonKey!, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    app.decorate('supabase', adminClient);
    app.decorate('supabaseAnon', anonClient);
    app.decorate('createSupabaseUserClient', (accessToken: string) =>
      createClient(supabaseUrl!, anonKey!, {
        auth: { autoRefreshToken: false, persistSession: false },
        global: { headers: { Authorization: `Bearer ${accessToken}` } },
      })
    );
    return;
  }

  if (isProduction) {
    throw new Error('SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are required in production');
  }

  app.log.warn('Supabase credentials are missing. Falling back to in-memory auth/slideshow store for development.');
  const state: InMemoryState = {
    usersByEmail: new Map<string, InMemoryUser>(),
    slideshows: new Map<string, InMemorySlideshow>(),
  };

  const fallbackClient = createInMemorySupabaseClient(state);
  app.decorate('supabase', fallbackClient as unknown as SupabaseClient);
  app.decorate('supabaseAnon', fallbackClient as unknown as SupabaseClient);
  app.decorate('createSupabaseUserClient', () => fallbackClient as unknown as SupabaseClient);
});

declare module 'fastify' {
  interface FastifyInstance {
    supabase: SupabaseClient;
    supabaseAnon: SupabaseClient;
    createSupabaseUserClient: (accessToken: string) => SupabaseClient;
  }
}
