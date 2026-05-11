/**
 * 评论区域 — 提交和展示评论的客户端组件
 */

'use client';

import { useState, useEffect } from 'react';

interface Comment {
  id: number;
  author_name: string;
  content: string;
  created_at: string;
  parent_id: number | null;
}

interface CommentSectionProps {
  postSlug: string;
}

export function CommentSection({ postSlug }: CommentSectionProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch(`/api/comments?post_slug=${postSlug}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setComments(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [postSlug]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !content.trim()) return;

    setSubmitting(true);
    setMessage('');

    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          post_slug: postSlug,
          author_name: name,
          author_email: email || undefined,
          content,
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(data.message || '评论已提交！');
        setName('');
        setEmail('');
        setContent('');
      } else {
        setMessage(data.error || '提交失败');
      }
    } catch {
      setMessage('网络错误');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="section-py bg-canvas-soft">
      <div className="container-content max-w-3xl">
        <h3 className="mb-xl">评论</h3>

        {/* 评论表单 */}
        <form onSubmit={handleSubmit} className="card-feature mb-xl">
          <h4 className="text-title-sm mb-md">参与讨论</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-md mb-md">
            <input
              type="text"
              placeholder="你的名字"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-text"
              required
            />
            <input
              type="email"
              placeholder="邮箱 (选填)"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-text"
            />
          </div>
          <textarea
            placeholder="写下你的想法..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="input-text min-h-[120px] resize-y"
            required
          />
          <div className="mt-md flex items-center gap-md">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? '提交中...' : '发布评论'}
            </button>
            {message && (
              <span className={`text-sm ${message.includes('失败') || message.includes('错误') ? 'text-error' : 'text-success'}`}>
                {message}
              </span>
            )}
          </div>
        </form>

        {/* 评论列表 */}
        {loading ? (
          <p className="text-sm text-muted">加载评论中...</p>
        ) : comments.length === 0 ? (
          <p className="text-sm text-muted">暂无评论，来第一个留言吧。</p>
        ) : (
          <div className="space-y-lg">
            {comments.map((comment) => (
              <div key={comment.id} className="card-feature">
                <div className="flex items-center gap-md mb-sm">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium text-primary">
                    {comment.author_name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">{comment.author_name}</p>
                    <p className="text-xs text-muted-soft">
                      {new Date(comment.created_at).toLocaleDateString('zh-CN', {
                        year: 'numeric', month: 'short', day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
                <p className="text-body-sm text-ink-body whitespace-pre-wrap">{comment.content}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
