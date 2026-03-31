import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PresentationView } from '@/components/presentation/PresentationView';
import type { PresentationDocument } from '@lumio/shared';
import { extractPresentationDocument } from '@/lib/runtime/document';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL || process.env.API_URL || 'http://localhost:3001';

async function getSharedDocument(shortId: string): Promise<PresentationDocument | null> {
  try {
    const res = await fetch(`${API_BASE}/api/share/${shortId}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = await res.json();
    return extractPresentationDocument(data);
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: { shortId: string } }): Promise<Metadata> {
  const document = await getSharedDocument(params.shortId);
  if (!document) return { title: '课件不存在 — Lumio' };

  return {
    title: `${document.meta.title} — Lumio`,
    description: `${document.meta.subject} · ${document.meta.grade} 互动课件`,
    openGraph: {
      title: document.meta.title,
      description: `${document.meta.subject} 互动课件`,
      siteName: 'Lumio',
    },
  };
}

export default async function SharePage({ params }: { params: { shortId: string } }) {
  const document = await getSharedDocument(params.shortId);
  if (!document) notFound();

  return (
    <div className="relative">
      <PresentationView document={document} />
      {/* Watermark */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-black/40 text-white/70 text-xs px-3 py-1 rounded-full pointer-events-none">
        由 Lumio 创建
      </div>
    </div>
  );
}
