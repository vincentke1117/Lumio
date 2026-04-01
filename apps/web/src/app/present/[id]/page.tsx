'use client';

import { useEffect, useState } from 'react';
import { slideshowsApi } from '@/lib/api';
import { PresentationView } from '@/components/presentation/PresentationView';
import type { PresentationDocument } from '@lumio/shared';
import { Loader2 } from 'lucide-react';
import { extractPresentationDocument } from '@/lib/runtime/document';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function PresentPage({ params }: { params: { id: string } }) {
  const [document, setDocument] = useState<PresentationDocument | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');

    (async () => {
      try {
        const data = await slideshowsApi.get(params.id);
        if (!active) {
          return;
        }
        setDocument(extractPresentationDocument(data));
      } catch {
        if (!active) {
          return;
        }
        setDocument(null);
        setError('课件不存在或无访问权限，请返回课件列表重试。');
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [params.id]);

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-white animate-spin" />
      </div>
    );
  }

  if (!document) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center px-6">
        <div className="max-w-md text-center space-y-4">
          <p className="text-sm text-red-300">{error || '课件加载失败，请稍后重试。'}</p>
          <Button asChild variant="secondary">
            <Link href="/dashboard">返回我的课件</Link>
          </Button>
        </div>
      </div>
    );
  }

  return <PresentationView document={document} />;
}
