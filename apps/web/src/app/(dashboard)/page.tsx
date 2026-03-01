'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useAuthStore } from '@/stores/authStore';
import { slideshowsApi } from '@/lib/api';
import { SlideshowCard } from '@/components/SlideshowCard';
import { Button } from '@/components/ui/button';
import { Sparkles, Plus, BookOpen, Loader2 } from 'lucide-react';

type SlideshowSummary = {
  id: string;
  title: string;
  subject: string;
  grade: string;
  updatedAt: string;
};

export default function DashboardPage() {
  const token = useAuthStore((s) => s.token);
  const [slideshows, setSlideshows] = useState<SlideshowSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [shareMessage, setShareMessage] = useState('');

  const load = useCallback(async () => {
    if (!token) return;
    try {
      const data = await slideshowsApi.list(token);
      setSlideshows(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (id: string) => {
    if (!token) return;
    if (!confirm('确认删除这个课件？')) return;
    await slideshowsApi.delete(id, token);
    setSlideshows((prev) => prev.filter((s) => s.id !== id));
  };

  const handleShare = async (id: string) => {
    if (!token) return;
    try {
      const { url } = await slideshowsApi.share(id, token);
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
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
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
