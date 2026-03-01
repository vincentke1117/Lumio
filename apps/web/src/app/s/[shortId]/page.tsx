import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PresentationView } from '@/components/PresentationView';
import type { SlideshowDocument } from '@lumio/shared';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

async function getSharedSlideshow(shortId: string): Promise<SlideshowDocument | null> {
  try {
    const res = await fetch(`${API_BASE}/api/share/${shortId}`, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data = await res.json();
    return data.slideshow as SlideshowDocument;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: { shortId: string } }): Promise<Metadata> {
  const slideshow = await getSharedSlideshow(params.shortId);
  if (!slideshow) return { title: '课件不存在 — Lumio' };

  return {
    title: `${slideshow.meta.title} — Lumio`,
    description: `${slideshow.meta.subject} · ${slideshow.meta.grade} 互动课件`,
    openGraph: {
      title: slideshow.meta.title,
      description: `${slideshow.meta.subject} 互动课件`,
      siteName: 'Lumio',
    },
  };
}

export default async function SharePage({ params }: { params: { shortId: string } }) {
  const slideshow = await getSharedSlideshow(params.shortId);
  if (!slideshow) notFound();

  return (
    <div className="relative">
      <PresentationView slideshow={slideshow} />
      {/* Watermark */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-black/40 text-white/70 text-xs px-3 py-1 rounded-full pointer-events-none">
        由 Lumio 创建
      </div>
    </div>
  );
}
