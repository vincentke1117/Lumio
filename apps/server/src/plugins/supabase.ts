import fp from 'fastify-plugin';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export default fp(async (app) => {
  const supabaseUrl = process.env.SUPABASE_URL!;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const anonKey = process.env.SUPABASE_ANON_KEY!;

  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const anonClient = createClient(supabaseUrl, anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  app.decorate('supabase', adminClient);
  app.decorate('supabaseAnon', anonClient);
  app.decorate('createSupabaseUserClient', (accessToken: string) =>
    createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } },
    })
  );
});

declare module 'fastify' {
  interface FastifyInstance {
    supabase: SupabaseClient;
    supabaseAnon: SupabaseClient;
    createSupabaseUserClient: (accessToken: string) => SupabaseClient;
  }
}
