/**
 * 管理员登录页 — 深色表面, 极简认证
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (res.ok) {
        router.push('/admin');
      } else {
        const data = await res.json();
        setError(data.error || '登录失败');
      }
    } catch {
      setError('网络错误');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-surface-dark flex items-center justify-center p-lg">
      <div className="w-full max-w-sm">
        <div className="text-center mb-xxl">
          <svg width="32" height="32" viewBox="0 0 20 20" fill="none" className="mx-auto mb-md">
            <circle cx="10" cy="10" r="3" fill="#cc785c" />
            <line x1="10" y1="2" x2="10" y2="7" stroke="#a09d96" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="10" y1="13" x2="10" y2="18" stroke="#a09d96" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="2" y1="10" x2="7" y2="10" stroke="#a09d96" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="13" y1="10" x2="18" y2="10" stroke="#a09d96" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <h1 className="font-display text-display-sm text-on-dark">Warm Ink</h1>
          <p className="mt-sm text-sm text-on-dark-soft">管理后台</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-surface-dark-elevated rounded-lg p-xl space-y-lg">
          <div>
            <label className="block text-sm text-on-dark-soft mb-xs">用户名</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full bg-surface-dark text-on-dark rounded-md border border-surface-dark-elevated px-[14px] py-[10px] text-sm outline-none focus:border-primary transition-colors"
              required
              autoFocus
            />
          </div>
          <div>
            <label className="block text-sm text-on-dark-soft mb-xs">密码</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-surface-dark text-on-dark rounded-md border border-surface-dark-elevated px-[14px] py-[10px] text-sm outline-none focus:border-primary transition-colors"
              required
            />
          </div>
          {error && <p className="text-sm text-error">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? '登录中...' : '登录'}
          </button>
        </form>

        <p className="mt-lg text-center">
          <a href="/" className="text-sm text-on-dark-soft hover:text-on-dark no-underline transition-colors">&larr; 返回首页</a>
        </p>
      </div>
    </div>
  );
}
