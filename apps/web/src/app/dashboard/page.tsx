'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { slideshowsApi } from '@/lib/api';
import { SlideshowCard } from '@/components/SlideshowCard';
import { Button } from '@/components/ui/button';
import { Sparkles, Plus, BookOpen, Loader2 } from 'lucide-react';
import { useAuthStore } from '@/stores/authStore';
import { getAdminExampleDocuments, isAdminUserEmail } from '@/lib/admin-examples';
import { extractPresentationDocument } from '@/lib/runtime/document';
import { isSceneDeckDocument, type PresentationDocument } from '@lumio/shared';

type SlideshowSummary = {
  id: string;
  title: string;
  subject: string;
  grade: string;
  updatedAt: string;
};

function signatureOfSummary(item: SlideshowSummary): string {
  return `${item.title}::${item.subject}::${item.grade}`;
}

function signatureOfExample(meta: { title: string; subject: string; grade: string }): string {
  return `${meta.title}::${meta.subject}::${meta.grade}`;
}

function dedupeSeededExamples(
  rows: SlideshowSummary[],
  seededSignatures: Set<string>,
): SlideshowSummary[] {
  const seen = new Set<string>();
  const result: SlideshowSummary[] = [];

  for (const row of rows) {
    const signature = signatureOfSummary(row);
    if (seededSignatures.has(signature)) {
      if (seen.has(signature)) {
        continue;
      }
      seen.add(signature);
    }
    result.push(row);
  }

  return result;
}

function isExampleDocumentUpToDate(document: PresentationDocument, expectedId: string): boolean {
  if (!isSceneDeckDocument(document)) {
    return false;
  }

  if (document.id !== expectedId) {
    return false;
  }

  return document.scenes.some((scene) => scene.timeline.length > 0);
}

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const [slideshows, setSlideshows] = useState<SlideshowSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [seedingExamples, setSeedingExamples] = useState(false);
  const [shareMessage, setShareMessage] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await slideshowsApi.list();
      const isAdmin = isAdminUserEmail(user?.email);
      const examples = getAdminExampleDocuments();
      const exampleSignatures = new Set(
        examples.map((example) =>
          signatureOfExample({
            title: example.meta.title,
            subject: example.meta.subject,
            grade: example.meta.grade,
          }),
        ),
      );
      const dedupedData = isAdmin ? dedupeSeededExamples(data, exampleSignatures) : data;

      if (isAdmin) {
        const existingSignatures = new Set(dedupedData.map((row) => signatureOfSummary(row)));
        const missingExamples = examples.filter((example) => {
          const signature = signatureOfExample({
            title: example.meta.title,
            subject: example.meta.subject,
            grade: example.meta.grade,
          });
          return !existingSignatures.has(signature);
        });

        if (missingExamples.length > 0) {
          setSeedingExamples(true);
          for (const example of missingExamples) {
            await slideshowsApi.create(example);
          }

          const seeded = await slideshowsApi.list();
          setSlideshows(dedupeSeededExamples(seeded, exampleSignatures));
          return;
        }

        const exampleBySignature = new Map(
          examples.map((example) => [
            signatureOfExample({
              title: example.meta.title,
              subject: example.meta.subject,
              grade: example.meta.grade,
            }),
            example,
          ]),
        );

        let upgradedAny = false;
        for (const row of dedupedData) {
          const signature = signatureOfSummary(row);
          const expectedExample = exampleBySignature.get(signature);
          if (!expectedExample) {
            continue;
          }

          try {
            const payload = await slideshowsApi.get(row.id);
            const document = extractPresentationDocument(payload);
            if (!isExampleDocumentUpToDate(document, expectedExample.id)) {
              await slideshowsApi.update(row.id, expectedExample);
              upgradedAny = true;
            }
          } catch {
            // Ignore a single broken row to keep dashboard list available.
          }
        }

        if (upgradedAny) {
          const refreshed = await slideshowsApi.list();
          setSlideshows(dedupeSeededExamples(refreshed, exampleSignatures));
          return;
        }
      }

      if (data.length === 0 && isAdmin) {
        setSeedingExamples(true);
        for (const example of examples) {
          await slideshowsApi.create(example);
        }

        const seeded = await slideshowsApi.list();
        setSlideshows(dedupeSeededExamples(seeded, exampleSignatures));
      } else {
        setSlideshows(dedupedData);
      }
    } catch {
      // ignore
    } finally {
      setSeedingExamples(false);
      setLoading(false);
    }
  }, [user?.email]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: string) => {
    if (!confirm('确认删除这个课件？')) return;
    await slideshowsApi.delete(id);
    setSlideshows((prev) => prev.filter((s) => s.id !== id));
  };

  const handleShare = async (id: string) => {
    try {
      const { url } = await slideshowsApi.share(id);
      await navigator.clipboard.writeText(url);
      setShareMessage('分享链接已复制到剪贴板！');
      setTimeout(() => setShareMessage(''), 3000);
    } catch {
      setShareMessage('生成分享链接失败');
      setTimeout(() => setShareMessage(''), 3000);
    }
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">我的课件</h1>
          <p className="text-muted-foreground mt-1">管理和创建您的互动课件</p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link href="/dashboard/generate">
              <Sparkles className="h-4 w-4 mr-2" />
              AI 生成
            </Link>
          </Button>
        </div>
      </div>

      {shareMessage && (
        <div className="mb-4 rounded-md bg-green-50 p-3 text-sm text-green-700">{shareMessage}</div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            {seedingExamples ? (
              <p className="text-sm text-muted-foreground">正在为 admin 初始化示例课件...</p>
            ) : null}
          </div>
        </div>
      ) : slideshows.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="text-lg font-medium mb-2">还没有课件</h2>
          <p className="text-muted-foreground mb-6">使用 AI 生成您的第一个互动课件</p>
          <Button asChild>
            <Link href="/dashboard/generate">
              <Sparkles className="h-4 w-4 mr-2" />
              AI 生成课件
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {slideshows.map((s) => (
            <SlideshowCard key={s.id} slideshow={s} onDelete={handleDelete} onShare={handleShare} />
          ))}
        </div>
      )}
    </div>
  );
}
