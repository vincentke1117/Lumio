// apps/web/src/lib/exporter/downloader.ts
import type { ExportResult } from './types';

export function downloadExport(exportResult: ExportResult): void {
  const url = URL.createObjectURL(exportResult.blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = exportResult.filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
