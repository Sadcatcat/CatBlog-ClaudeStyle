/**
 * Admin Posts Management — List, filter, quick actions
 */

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Post {
  id: number;
  title: string;
  slug: string;
  status: string;
  category_name?: string;
  published_at?: string;
  created_at: string;
}

export default function AdminPostsPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetch(`/api/posts?limit=50${filter !== 'all' ? `&status=${filter}` : ''}`)
      .then((r) => r.json())
      .then((data) => setPosts(data.posts || []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  async function deletePost(slug: string) {
    if (!confirm('确定删除文章？此操作不可撤销。')) return;
    await fetch(`/api/posts/${slug}`, { method: 'DELETE' });
    setPosts(posts.filter((p) => p.slug !== slug));
  }

  return (
    <div className="space-y-lg">
      <div className="flex flex-wrap items-center justify-between gap-md">
        <div className="flex gap-xs">
          {[
            { key: 'all', label: '全部' },
            { key: 'published', label: '已发布' },
            { key: 'draft', label: '草稿' },
            { key: 'archived', label: '已归档' },
          ].map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`tab-category ${filter === f.key ? 'tab-category-active' : ''}`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <Link href="/admin/editor" className="btn-primary text-xs">+ 写文章</Link>
      </div>

      {loading ? (
        <p className="text-sm text-muted">加载中...</p>
      ) : posts.length === 0 ? (
        <div className="text-center py-xxl bg-canvas rounded-lg border border-hairline">
          <p className="text-muted">暂无文章</p>
          <Link href="/admin/editor" className="btn-primary mt-lg inline-flex">写第一篇文章</Link>
        </div>
      ) : (
        <div className="bg-canvas rounded-lg border border-hairline divide-y divide-hairline-soft">
          {posts.map((post) => (
            <div key={post.id} className="flex flex-wrap items-center justify-between gap-md px-lg py-md">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-sm">
                  <Link href={`/admin/editor?slug=${post.slug}`} className="text-sm font-medium text-ink hover:text-primary truncate no-underline">
                    {post.title || '无标题'}
                  </Link>
                  <StatusBadge status={post.status} />
                </div>
                <div className="flex items-center gap-sm mt-xs">
                  {post.category_name && <span className="text-xs text-muted-soft">{post.category_name}</span>}
                  <span className="text-xs text-muted-soft">
                    {post.published_at
                      ? new Date(post.published_at).toLocaleDateString('zh-CN')
                      : '草稿'}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-sm flex-shrink-0">
                <Link href={`/blog/${post.slug}`} className="text-xs text-muted hover:text-primary no-underline">查看</Link>
                <Link href={`/admin/editor?slug=${post.slug}`} className="text-xs text-muted hover:text-primary no-underline">编辑</Link>
                <button
                  onClick={() => deletePost(post.slug)}
                  className="text-xs text-error hover:text-error/80"
                >
                  删除
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    published: 'bg-success/15 text-success',
    draft: 'bg-warning/15 text-warning',
    archived: 'bg-muted/15 text-muted',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-pill font-medium ${colors[status] || ''}`}>
      {{ published: '已发布', draft: '草稿', archived: '已归档' }[status] || status}
    </span>
  );
}
