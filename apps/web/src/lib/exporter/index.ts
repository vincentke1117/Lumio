// apps/web/src/lib/exporter/index.ts
import type { Slideshow } from '@lumio/shared';
import type { ExportOptions, ExportResult } from './types';
import { generateHtml } from './html-generator';

export async function exportSlideshow(
  slideshow: Slideshow,
  options: ExportOptions
): Promise<ExportResult> {
  if (options.format === 'html') {
    return exportAsHtml(slideshow, options);
  }

  throw new Error(`Unsupported format: ${options.format}`);
}

async function exportAsHtml(
  slideshow: Slideshow,
  options: ExportOptions
): Promise<ExportResult> {
  const html = await generateHtml(slideshow, options);

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const filename = `${slideshow.meta.title.replace(/[^a-zA-Z0-9\u4e00-\u9fa5]/g, '_')}_${formatDate(new Date())}.html`;

  return {
    blob,
    filename,
    size: blob.size,
  };
}

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0].replace(/-/g, '');
}

export type { ExportOptions, ExportResult } from './types';
