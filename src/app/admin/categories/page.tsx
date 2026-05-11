/**
 * Admin Categories Management
 */

'use client';

import { useState, useEffect } from 'react';

interface Category {
  id: number;
  name: string;
  slug: string;
  description?: string;
  post_count: number;
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    loadCategories();
  }, []);

  function loadCategories() {
    setLoading(true);
    fetch('/api/categories')
      .then((r) => r.json())
      .then(setCategories)
      .catch(console.error)
      .finally(() => setLoading(false));
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;

    const res = await fetch('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, description }),
    });

    if (res.ok) {
      setName('');
      setDescription('');
      setMessage('分类已创建');
      loadCategories();
    } else {
      const err = await res.json();
      setMessage(err.error || '创建失败');
    }
  }

  async function handleDelete(slug: string) {
    if (!confirm('确定删除此分类？')) return;
    await fetch(`/api/categories/${slug}`, { method: 'DELETE' });
    loadCategories();
  }

  return (
    <div className="space-y-xl max-w-2xl">
      {/* Create form */}
      <form onSubmit={handleCreate} className="bg-canvas rounded-lg border border-hairline p-lg space-y-md">
        <h3 className="text-title-sm text-ink">新建分类</h3>
        <div className="flex gap-sm">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="分类名称"
            className="input-text flex-1"
            required
          />
          <button type="submit" className="btn-primary text-xs">添加</button>
        </div>
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="描述（选填）"
          className="input-text"
        />
        {message && <p className="text-xs text-success">{message}</p>}
      </form>

      {/* List */}
      {loading ? (
        <p className="text-sm text-muted">加载中...</p>
      ) : (
        <div className="bg-canvas rounded-lg border border-hairline divide-y divide-hairline-soft">
          {categories.map((cat) => (
            <div key={cat.id} className="flex items-center justify-between px-lg py-md">
              <div>
                <p className="text-sm font-medium text-ink">{cat.name}</p>
                <p className="text-xs text-muted-soft">{cat.slug} &middot; {cat.post_count} 篇文章</p>
              </div>
              <button onClick={() => handleDelete(cat.slug)} className="text-xs text-error hover:text-error/80">
                删除
              </button>
            </div>
          ))}
          {categories.length === 0 && (
            <p className="px-lg py-md text-sm text-muted">暂无分类</p>
          )}
        </div>
      )}
    </div>
  );
}
