/**
 * Admin Post Editor — Markdown editor with all post metadata
 * Handles both create and edit (via ?slug= query param)
 */

'use client';

import { useState, useEffect, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';

const MDEditor = dynamic(() => import('@uiw/react-md-editor'), { ssr: false });

export default function EditorPageWrapper() {
  return (
    <Suspense fallback={<div className="text-sm text-muted">加载编辑器中...</div>}>
      <EditorPage />
    </Suspense>
  );
}

interface Category {
  id: number;
  name: string;
  slug: string;
}

interface Tag {
  id: number;
  name: string;
  slug: string;
}

function EditorPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editSlug = searchParams.get('slug');

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [selectedTags, setSelectedTags] = useState<number[]>([]);
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [isFeatured, setIsFeatured] = useState(false);
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [tags, setTags] = useState<Tag[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Load data
  useEffect(() => {
    fetch('/api/categories').then((r) => r.json()).then(setCategories).catch(() => {});
    fetch('/api/tags').then((r) => r.json()).then(setTags).catch(() => {});
  }, []);

  // Load existing post for editing
  useEffect(() => {
    if (!editSlug) return;
    fetch(`/api/posts/${editSlug}`)
      .then((r) => r.json())
      .then((post) => {
        setTitle(post.title || '');
        setContent(post.content || '');
        setExcerpt(post.excerpt || '');
        setCategoryId(post.category_id || '');
        setSelectedTags(post.tags?.map((t: any) => t.id) || []);
        setStatus(post.status || 'draft');
        setIsFeatured(!!post.is_featured);
        setSeoTitle(post.seo_title || '');
        setSeoDescription(post.seo_description || '');
      })
      .catch(() => setMessage('加载文章失败'));
  }, [editSlug]);

  const toggleTag = useCallback((tagId: number) => {
    setSelectedTags((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  }, []);

  async function handleSave(publishStatus?: 'draft' | 'published') {
    setSaving(true);
    setMessage('');

    const finalStatus = publishStatus || status;
    const payload = {
      title,
      content,
      excerpt: excerpt || undefined,
      category_id: categoryId || null,
      tag_ids: selectedTags,
      status: finalStatus,
      is_featured: isFeatured,
      seo_title: seoTitle || undefined,
      seo_description: seoDescription || undefined,
    };

    try {
      const url = editSlug ? `/api/posts/${editSlug}` : '/api/posts';
      const method = editSlug ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const data = await res.json();
        setMessage('保存成功！');
        if (!editSlug) {
          router.push(`/admin/editor?slug=${data.slug}`);
        }
      } else {
        const err = await res.json();
        setMessage(err.error || '保存失败');
      }
    } catch {
      setMessage('网络错误');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-xl max-w-5xl">
      {/* Title */}
      <div>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="文章标题..."
          className="w-full text-display-sm font-display bg-transparent border-none outline-none text-ink placeholder:text-muted-soft"
        />
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-sm">
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : '')}
          className="input-text w-auto text-sm"
        >
          <option value="">无分类</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button
          onClick={() => handleSave('draft')}
          className="btn-secondary text-xs"
          disabled={saving}
        >
          保存草稿
        </button>
        <button
          onClick={() => handleSave('published')}
          className="btn-primary text-xs"
          disabled={saving}
        >
          {editSlug ? '更新' : '发布'}
        </button>
        <button
          onClick={() => setIsFeatured(!isFeatured)}
          className={`text-xs px-3 py-1.5 rounded-md border transition-colors ${
            isFeatured ? 'bg-accent-amber/15 text-accent-amber border-accent-amber/30' : 'text-muted border-hairline'
          }`}
        >
          {isFeatured ? '★ 精选' : '☆ 设为精选'}
        </button>
        {message && (
          <span className={`text-xs ${message.includes('Failed') || message.includes('error') ? 'text-error' : 'text-success'}`}>
            {message}
          </span>
        )}
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-xs">
        {tags.map((tag) => (
          <button
            key={tag.id}
            onClick={() => toggleTag(tag.id)}
            className={`text-xs px-2.5 py-1 rounded-pill border transition-colors ${
              selectedTags.includes(tag.id)
                ? 'bg-primary text-on-primary border-primary'
                : 'text-muted border-hairline hover:border-primary hover:text-primary'
            }`}
          >
            #{tag.name}
          </button>
        ))}
      </div>

      {/* Markdown Editor */}
      <div data-color-mode="light">
        <MDEditor
          value={content}
          onChange={(val) => setContent(val || '')}
          height={500}
          preview="live"
        />
      </div>

      {/* Excerpt */}
      <div>
        <label className="block text-sm text-muted mb-xs">摘要（在列表页展示）</label>
        <textarea
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          className="input-text min-h-[80px]"
          placeholder="写一段简短的文章摘要..."
          maxLength={500}
        />
        <p className="text-xs text-muted-soft mt-xs">{excerpt.length}/500</p>
      </div>

      {/* SEO */}
      <details className="bg-canvas-soft rounded-lg p-lg">
        <summary className="text-sm font-medium text-ink cursor-pointer">SEO 设置</summary>
        <div className="mt-lg space-y-md">
          <div>
            <label className="block text-sm text-muted mb-xs">SEO 标题（最多70字符）</label>
            <input
              type="text"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
              className="input-text"
              maxLength={70}
            />
            <p className="text-xs text-muted-soft mt-xs">{seoTitle.length}/70</p>
          </div>
          <div>
            <label className="block text-sm text-muted mb-xs">SEO 描述（最多160字符）</label>
            <textarea
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
              className="input-text min-h-[60px]"
              maxLength={160}
            />
            <p className="text-xs text-muted-soft mt-xs">{seoDescription.length}/160</p>
          </div>
        </div>
      </details>
    </div>
  );
}
