import { createClient } from '@supabase/supabase-js';
import type { Readable } from 'stream';

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'lumio-uploads';

function getStorageClient() {
  const supabaseUrl = process.env.SUPABASE_URL!;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  return createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function saveFile(filename: string, stream: Readable, userId: string): Promise<string> {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, '_');
  const path = `${userId}/${Date.now()}-${safeName}`;

  // Collect stream into buffer
  const chunks: Buffer[] = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const buffer = Buffer.concat(chunks);

  const { error } = await getStorageClient().storage.from(BUCKET).upload(path, buffer, {
    upsert: false,
  });

  if (error) throw new Error(`Storage upload failed: ${error.message}`);

  const { data } = getStorageClient().storage.from(BUCKET).getPublicUrl(path);
  return data.publicUrl;
}
