'use client';

import { useEffect, useState } from 'react';
import { slideshowsApi } from '@/lib/api';
import { PresentationView } from '@/components/presentation/PresentationView';
import type { PresentationDocument } from '@lumio/shared';
import { Loader2 } from 'lucide-react';
import { extractPresentationDocument } from '@/lib/runtime/document';

export default function PresentPage({ params }: { params: { id: string } }) {
  const [document, setDocument] = useState<PresentationDocument | null>(null);

  useEffect(() => {
    slideshowsApi.get(params.id).then((data) => {
      setDocument(extractPresentationDocument(data));
    });
  }, [params.id]);

  if (!document) {
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-white animate-spin" />
      </div>
    );
  }

  return (
    <PresentationView
      document={document}
    />
  );
}
