/**
 * Admin Tags Management
 */

'use client';

import { useState, useEffect } from 'react';

interface Tag {
  id: number;
  name: string;
  slug: string;
  post_count: number;
}

export default function AdminTagsPage() {
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => { loadTags(); }, []);

  function loadTags() {
    setLoading(true);
    fetch('/api/tags').then((r) => r.json()).then(setTags).catch(console.error).finally(() => setLoading(false));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    const res = await fetch('/api/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });

    if (res.ok) {
      setName('');
      setMessage('标签已创建');
      loadTags();
    } else {
      const err = await res.json();
      setMessage(err.error || '创建失败');
    }
  }

  return (
    <div className="space-y-xl max-w-2xl">
      <form onSubmit={handleCreate} className="bg-canvas rounded-lg border border-hairline p-lg space-y-md">
        <h3 className="text-title-sm text-ink">新建标签</h3>
        <div className="flex gap-sm">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="标签名称"
            className="input-text flex-1"
            required
          />
          <button type="submit" className="btn-primary text-xs">添加</button>
        </div>
        {message && <p className="text-xs text-success">{message}</p>}
      </form>

      {loading ? (
        <p className="text-sm text-muted">加载中...</p>
      ) : (
        <div className="flex flex-wrap gap-sm">
          {tags.map((tag) => (
            <div key={tag.id} className="flex items-center gap-sm bg-canvas rounded-pill border border-hairline px-md py-sm">
              <span className="text-sm text-ink">{tag.name}</span>
              <span className="text-xs text-muted-soft">({tag.post_count})</span>
            </div>
          ))}
          {tags.length === 0 && <p className="text-sm text-muted">暂无标签</p>}
        </div>
      )}
    </div>
  );
}
