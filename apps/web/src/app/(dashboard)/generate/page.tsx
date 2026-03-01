'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { generateApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Sparkles, Loader2 } from 'lucide-react';

const SUBJECTS = [
  { value: 'physics', label: '物理' },
  { value: 'chemistry', label: '化学' },
  { value: 'math', label: '数学' },
  { value: 'biology', label: '生物' },
  { value: 'history', label: '历史' },
  { value: 'geography', label: '地理' },
];

const GRADES = [
  { value: 'junior_1', label: '初一' },
  { value: 'junior_2', label: '初二' },
  { value: 'junior_3', label: '初三' },
  { value: 'senior_1', label: '高一' },
  { value: 'senior_2', label: '高二' },
  { value: 'senior_3', label: '高三' },
];

type Phase = 'form' | 'generating';

export default function GeneratePage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.token);
  const [topic, setTopic] = useState('');
  const [subject, setSubject] = useState('physics');
  const [grade, setGrade] = useState('senior_1');
  const [phase, setPhase] = useState<Phase>('form');
  const [error, setError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setError('');
    setPhase('generating');

    try {
      const { jobId } = await generateApi.start(topic, subject, grade, token);
      setStatusMessage('AI 正在生成课件，请稍候...');

      // Poll for completion
      const poll = async () => {
        const result = await generateApi.status(jobId, token);
        if (result.status === 'completed' && result.result) {
          const data = result.result as { id?: string };
          if (data.id) {
            router.push(`/dashboard/editor/${data.id}`);
          } else {
            router.push('/dashboard');
          }
        } else if (result.status === 'failed') {
          setError(result.error || '生成失败，请重试');
          setPhase('form');
        } else {
          setTimeout(poll, 2000);
        }
      };

      setTimeout(poll, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败');
      setPhase('form');
    }
  };

  if (phase === 'generating') {
    return (
      <div className="p-8 flex flex-col items-center justify-center min-h-[60vh]">
        <div className="text-center max-w-md">
          <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-6">
            <Loader2 className="h-8 w-8 text-blue-600 animate-spin" />
          </div>
          <h2 className="text-xl font-semibold mb-2">AI 生成中</h2>
          <p className="text-muted-foreground mb-4">{statusMessage}</p>
          <p className="text-sm text-muted-foreground">正在分析「{topic}」，生成互动动画课件...</p>
          <div className="mt-6 space-y-2 text-left bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
              分析知识点结构
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-blue-300 animate-pulse" style={{ animationDelay: '0.5s' }} />
              选择适合的动画组件
            </div>
            <div className="flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-blue-200 animate-pulse" style={{ animationDelay: '1s' }} />
              生成课件 JSON 数据
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-blue-500" />
            AI 生成课件
          </h1>
          <p className="text-muted-foreground mt-1">输入知识点，AI 自动生成带动画的互动课件</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>填写课件信息</CardTitle>
            <CardDescription>AI 将根据知识点和年级生成最合适的互动动画</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
              )}

              <div className="space-y-2">
                <Label htmlFor="topic">知识点 / 主题</Label>
                <Input
                  id="topic"
                  placeholder="例如：牛顿第三定律、简谐运动、函数导数..."
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  required
                />
                <p className="text-xs text-muted-foreground">描述越具体，生成效果越好</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="subject">学科</Label>
                  <select
                    id="subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {SUBJECTS.map((s) => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="grade">年级</Label>
                  <select
                    id="grade"
                    value={grade}
                    onChange={(e) => setGrade(e.target.value)}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {GRADES.map((g) => (
                      <option key={g.value} value={g.value}>{g.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <Button type="submit" className="w-full" size="lg">
                <Sparkles className="h-4 w-4 mr-2" />
                开始生成
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
