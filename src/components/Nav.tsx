/**
 * 顶部导航 — DESIGN.md `top-nav` 组件
 * 奶油色导航栏, 64px 高度, 星标 + 品牌名, 珊瑚色 CTA
 */

'use client';

import Link from 'next/link';
import { useState } from 'react';

export function Nav({ blogTitle }: { blogTitle?: string }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const title = blogTitle || 'Warm Ink';

  return (
    <header className="sticky top-0 z-50 bg-canvas/95 backdrop-blur-sm border-b border-hairline">
      <nav className="container-content flex items-center justify-between h-16">
        {/* Logo / 品牌名 */}
        <Link href="/" className="flex items-center gap-2 text-ink no-underline hover:text-ink">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="flex-shrink-0">
            <circle cx="10" cy="10" r="3" fill="#141413" />
            <line x1="10" y1="2" x2="10" y2="7" stroke="#141413" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="10" y1="13" x2="10" y2="18" stroke="#141413" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="2" y1="10" x2="7" y2="10" stroke="#141413" strokeWidth="1.5" strokeLinecap="round" />
            <line x1="13" y1="10" x2="18" y2="10" stroke="#141413" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          <span className="font-display text-title-md tracking-tight">{title}</span>
        </Link>

        {/* 桌面端导航链接 */}
        <div className="hidden md:flex items-center gap-6">
          <Link href="/" className="text-sm font-medium text-muted hover:text-ink transition-colors no-underline">
            首页
          </Link>
          <Link href="/blog" className="text-sm font-medium text-muted hover:text-ink transition-colors no-underline">
            博客
          </Link>
          <Link href="/about" className="text-sm font-medium text-muted hover:text-ink transition-colors no-underline">
            关于
          </Link>
          <Link
            href="/admin"
            className="btn-primary text-xs"
          >
            管理后台
          </Link>
        </div>

        {/* 移动端汉堡菜单 */}
        <button
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="展开菜单"
        >
          <span className={`block w-5 h-px bg-ink transition-transform ${menuOpen ? 'rotate-45 translate-y-[3px]' : ''}`} />
          <span className={`block w-5 h-px bg-ink transition-opacity ${menuOpen ? 'opacity-0' : ''}`} />
          <span className={`block w-5 h-px bg-ink transition-transform ${menuOpen ? '-rotate-45 -translate-y-[5px]' : ''}`} />
        </button>
      </nav>

      {/* 移动端菜单 */}
      {menuOpen && (
        <div className="md:hidden bg-canvas border-t border-hairline animate-fade-in">
          <div className="container-content py-lg flex flex-col gap-4">
            <Link href="/" className="text-body-md text-ink no-underline" onClick={() => setMenuOpen(false)}>首页</Link>
            <Link href="/blog" className="text-body-md text-ink no-underline" onClick={() => setMenuOpen(false)}>博客</Link>
            <Link href="/about" className="text-body-md text-ink no-underline" onClick={() => setMenuOpen(false)}>关于</Link>
            <Link href="/admin" className="btn-primary w-fit" onClick={() => setMenuOpen(false)}>管理后台</Link>
          </div>
        </div>
      )}
    </header>
  );
}
