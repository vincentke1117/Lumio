'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/authStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ADMIN_EMAIL, ADMIN_NAME, ADMIN_PASSWORD } from '@/lib/admin-examples';

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const register = useAuthStore((s) => s.register);
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState(ADMIN_PASSWORD);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const triedAutoLoginRef = useRef(false);

  const handleAdminAutoLogin = useCallback(async () => {
    setError('');
    setLoading(true);
    try {
      await login(ADMIN_EMAIL, ADMIN_PASSWORD);
      router.push('/dashboard');
      return;
    } catch {
      // If admin account does not exist yet, create it automatically.
    }

    try {
      await register(ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME);
    } catch {
      // Ignore registration conflict and retry login.
    }

    try {
      await login(ADMIN_EMAIL, ADMIN_PASSWORD);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : '自动登录失败');
    } finally {
      setLoading(false);
    }
  }, [login, register, router]);

  useEffect(() => {
    if (triedAutoLoginRef.current) {
      return;
    }
    triedAutoLoginRef.current = true;
    void handleAdminAutoLogin();
  }, [handleAdminAutoLogin]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : '登录失败');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">欢迎回来</CardTitle>
          <CardDescription>默认将自动登录 admin 账号，也可手动切换账号</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="space-y-4">
            {error && (
              <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</div>
            )}
            <div className="space-y-2">
              <Label htmlFor="email">邮箱</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密码</Label>
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </CardContent>
          <CardFooter className="flex flex-col gap-3">
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? '登录中...' : '登录'}
            </Button>
            <p className="text-sm text-muted-foreground">
              还没有账号？{' '}
              <Link href="/register" className="text-primary hover:underline">
                立即注册
              </Link>
            </p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
