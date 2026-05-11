/**
 * 管理仪表盘概览 — 数据分析摘要 + 快捷操作
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Stats {
  overview: {
    total_views: number;
    total_uv: number;
    total_reads: number;
    posts_with_views: number;
  };
  topPosts: Array<{ id: number; title: string; slug: string; total_views: number }>;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [totalPosts, setTotalPosts] = useState(0);
  const [draftPosts, setDraftPosts] = useState(0);
  const [pendingComments, setPendingComments] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch('/api/analytics?days=30').then((r) => r.json()),
      fetch('/api/posts?status=published&limit=1').then((r) => r.json()),
      fetch('/api/posts?status=draft&limit=1').then((r) => r.json()),
      fetch('/api/comments?status=pending').then((r) => r.json()),
    ])
      .then(([aStats, pubPosts, draftRes, pendingRes]) => {
        setStats(aStats);
        setTotalPosts(pubPosts.pagination?.total || 0);
        setDraftPosts(draftRes.pagination?.total || 0);
        setPendingComments(Array.isArray(pendingRes) ? pendingRes.length : 0);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className="text-sm text-muted">加载中...</div>;
  }

  return (
    <div className="space-y-xl">
      {/* 统计卡片 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-lg">
        <StatCard label="总浏览" value={stats?.overview?.total_views || 0} />
        <StatCard label="独立访客" value={stats?.overview?.total_uv || 0} />
        <StatCard label="已发布" value={totalPosts} />
        <StatCard label="草稿" value={draftPosts} />
      </div>

      {/* 快捷操作 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
        <Link href="/admin/editor" className="bg-primary text-on-primary rounded-lg p-lg text-center no-underline hover:bg-primary-active transition-colors">
          <span className="text-2xl block mb-sm">+</span>
          <span className="text-sm font-medium">写文章</span>
        </Link>
        <Link href="/admin/posts" className="bg-canvas-card rounded-lg p-lg text-center no-underline hover:shadow-sm transition-shadow">
          <span className="text-2xl block mb-sm">◇</span>
          <span className="text-sm font-medium text-ink">文章管理</span>
        </Link>
        <Link href="/admin/comments" className="bg-canvas-card rounded-lg p-lg text-center no-underline hover:shadow-sm transition-shadow">
          <span className="text-2xl block mb-sm">◈</span>
          <span className="text-sm font-medium text-ink">
            评论管理 {pendingComments > 0 && `(${pendingComments})`}
          </span>
        </Link>
        <Link href="/admin/settings" className="bg-canvas-card rounded-lg p-lg text-center no-underline hover:shadow-sm transition-shadow">
          <span className="text-2xl block mb-sm">◎</span>
          <span className="text-sm font-medium text-ink">设置</span>
        </Link>
      </div>

      {/* 热门文章 */}
      {stats?.topPosts && stats.topPosts.length > 0 && (
        <div>
          <h3 className="text-title-sm text-ink mb-lg">热门文章 (30天)</h3>
          <div className="bg-canvas rounded-lg border border-hairline divide-y divide-hairline-soft">
            {stats.topPosts.slice(0, 5).map((post, i) => (
              <div key={post.id} className="flex items-center justify-between px-lg py-md">
                <div className="flex items-center gap-md min-w-0">
                  <span className="text-sm text-muted-soft w-6">{i + 1}</span>
                  <Link href={`/blog/${post.slug}`} className="text-sm text-ink hover:text-primary truncate no-underline">
                    {post.title}
                  </Link>
                </div>
                <span className="text-sm text-muted flex-shrink-0 ml-md">{post.total_views} 次浏览</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-canvas rounded-lg border border-hairline p-lg">
      <p className="text-xs text-muted-soft uppercase tracking-wider mb-xs">{label}</p>
      <p className="font-display text-display-md text-ink">{value.toLocaleString()}</p>
    </div>
  );
}
