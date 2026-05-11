/**
 * Admin Comments — Moderation dashboard
 */

'use client';

import { useState, useEffect } from 'react';

interface Comment {
  id: number;
  post_title: string;
  post_slug: string;
  author_name: string;
  author_email?: string;
  content: string;
  status: string;
  created_at: string;
}

export default function AdminCommentsPage() {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    setLoading(true);
    fetch(`/api/comments?status=${filter}`)
      .then((r) => r.json())
      .then((data) => setComments(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filter]);

  async function moderateComment(id: number, status: string) {
    await fetch(`/api/comments/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    setComments(comments.filter((c) => c.id !== id));
  }

  async function deleteComment(id: number) {
    if (!confirm('确定删除此评论？')) return;
    await fetch(`/api/comments/${id}`, { method: 'DELETE' });
    setComments(comments.filter((c) => c.id !== id));
  }

  return (
    <div className="space-y-lg">
      <div className="flex gap-xs">
        {[
          { key: 'pending', label: '待审核' },
          { key: 'approved', label: '已通过' },
          { key: 'spam', label: '垃圾' },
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

      {loading ? (
        <p className="text-sm text-muted">加载中...</p>
      ) : comments.length === 0 ? (
        <p className="text-sm text-muted">暂无相关评论</p>
      ) : (
        <div className="space-y-md">
          {comments.map((comment) => (
            <div key={comment.id} className="bg-canvas rounded-lg border border-hairline p-lg">
              <div className="flex items-start justify-between gap-md mb-sm">
                <div>
                  <p className="text-sm font-medium text-ink">{comment.author_name}</p>
                  {comment.author_email && (
                    <p className="text-xs text-muted-soft">{comment.author_email}</p>
                  )}
                  <p className="text-xs text-muted-soft mt-xs">
                    来自 <a href={`/blog/${comment.post_slug}`} className="text-primary hover:text-primary-active">{comment.post_title}</a>
                    {' '}&middot;{' '}
                    {new Date(comment.created_at).toLocaleDateString('zh-CN')}
                  </p>
                </div>
                <div className="flex items-center gap-xs flex-shrink-0">
                  {filter === 'pending' && (
                    <>
                      <button
                        onClick={() => moderateComment(comment.id, 'approved')}
                        className="text-xs text-success hover:text-success/80"
                      >
                        通过
                      </button>
                      <button
                        onClick={() => moderateComment(comment.id, 'spam')}
                        className="text-xs text-warning hover:text-warning/80"
                      >
                        垃圾
                      </button>
                    </>
                  )}
                  <button onClick={() => deleteComment(comment.id)} className="text-xs text-error hover:text-error/80">
                    删除
                  </button>
                </div>
              </div>
              <p className="text-body-sm text-ink-body whitespace-pre-wrap">{comment.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
