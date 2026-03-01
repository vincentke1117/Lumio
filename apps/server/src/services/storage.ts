import { createWriteStream, mkdirSync } from 'fs';
import { join } from 'path';
import { pipeline } from 'stream/promises';
import type { Readable } from 'stream';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';

mkdirSync(UPLOAD_DIR, { recursive: true });

export async function saveFile(filename: string, stream: Readable): Promise<string> {
  const safeName = `${Date.now()}-${filename.replace(/[^a-zA-Z0-9._-]/g, '_')}`;
  const dest = join(UPLOAD_DIR, safeName);
  await pipeline(stream, createWriteStream(dest));
  return `/uploads/${safeName}`;
}
