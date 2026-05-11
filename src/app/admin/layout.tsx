/**
 * Admin Layout — Protected dashboard with sidebar navigation
 * DESIGN.md dark-surface styling for the admin workspace
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

interface User {
  id: number;
  username: string;
  role: string;
}

const navItems = [
  { href: '/admin', label: '概览', icon: '◆' },
  { href: '/admin/posts', label: '文章', icon: '◇' },
  { href: '/admin/editor', label: '写文章', icon: '+' },
  { href: '/admin/categories', label: '分类', icon: '○' },
  { href: '/admin/tags', label: '标签', icon: '#' },
  { href: '/admin/comments', label: '评论', icon: '◈' },
  { href: '/admin/analytics', label: '数据分析', icon: '◉' },
  { href: '/admin/settings', label: '设置', icon: '◎' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // Skip auth check for login page
  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginPage) {
      setLoading(false);
      return;
    }

    fetch('/api/auth/check')
      .then((r) => {
        if (r.ok) return r.json();
        throw new Error('Not authenticated');
      })
      .then((data) => {
        if (data.authenticated) {
          setUser(data.user);
        } else {
          router.push('/admin/login');
        }
      })
      .catch(() => {
        if (!isLoginPage) router.push('/admin/login');
      })
      .finally(() => setLoading(false));
  }, [isLoginPage, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center">
        <div className="text-muted text-sm">Loading...</div>
      </div>
    );
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-canvas flex">
      {/* Sidebar — dark surface */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-surface-dark text-on-dark flex flex-col transform transition-transform lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center gap-2 h-16 px-lg border-b border-surface-dark-elevated">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <circle cx="10" cy="10" r="3" fill="#cc785c" />
            <line x1="10" y1="2" x2="10" y2="7" stroke="#a09d96" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="10" y1="13" x2="10" y2="18" stroke="#a09d96" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="2" y1="10" x2="7" y2="10" stroke="#a09d96" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="13" y1="10" x2="18" y2="10" stroke="#a09d96" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="font-display text-title-sm text-on-dark">Dashboard</span>
        </div>

        <nav className="flex-1 px-md py-lg space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-md px-md py-sm rounded-md text-sm transition-colors no-underline
                  ${isActive
                    ? 'bg-surface-dark-elevated text-on-dark font-medium'
                    : 'text-on-dark-soft hover:text-on-dark hover:bg-surface-dark-soft'
                  }`}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="text-xs w-4">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-lg py-md border-t border-surface-dark-elevated">
          <div className="flex items-center gap-sm">
            <div className="w-7 h-7 rounded-full bg-primary/30 flex items-center justify-center">
              <span className="text-xs text-on-dark font-medium">{user.username.charAt(0).toUpperCase()}</span>
            </div>
            <div>
              <p className="text-xs text-on-dark font-medium">{user.username}</p>
              <Link href="/" className="text-xs text-on-dark-soft hover:text-on-dark no-underline">查看网站</Link>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-ink/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-64">
        {/* Top bar */}
        <header className="sticky top-0 z-20 bg-canvas/95 backdrop-blur-sm border-b border-hairline h-16 flex items-center px-lg">
          <button
            className="lg:hidden mr-md p-1"
            onClick={() => setSidebarOpen(true)}
          >
            <span className="block w-5 h-px bg-ink mb-1" />
            <span className="block w-5 h-px bg-ink mb-1" />
            <span className="block w-5 h-px bg-ink" />
          </button>
          <h2 className="text-title-sm text-ink">
            {navItems.find((i) => {
              if (i.href === '/admin') return pathname === '/admin';
              return pathname.startsWith(i.href);
            })?.label || 'Admin'}
          </h2>
        </header>

        <div className="p-lg lg:p-xl">
          {children}
        </div>
      </div>
    </div>
  );
}
