// apps/web/src/lib/exporter/types.ts
export interface ExportOptions {
  format: 'html';
  includeAnimations: boolean;
  offlineMode: 'full' | 'cdn';
}

export interface ExportResult {
  blob: Blob;
  filename: string;
  size: number;
}
