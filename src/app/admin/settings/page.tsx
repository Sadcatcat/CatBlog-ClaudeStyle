/**
 * Admin Settings — Blog configuration panel
 */

'use client';

import { useState, useEffect } from 'react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/settings')
      .then((r) => r.json())
      .then(setSettings)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  function updateField(key: string, value: string) {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    setMessage('');

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      if (res.ok) {
        setMessage('设置已保存！');
      } else {
        setMessage('保存失败');
      }
    } catch {
      setMessage('网络错误');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-muted">加载中...</p>;

  return (
    <div className="max-w-2xl space-y-xl">
      {/* General */}
      <div className="bg-canvas rounded-lg border border-hairline p-lg space-y-md">
        <h3 className="text-title-sm text-ink">基本设置</h3>
        <Field label="博客标题" value={settings.blog_title || ''} onChange={(v) => updateField('blog_title', v)} />
        <Field label="博客描述" value={settings.blog_description || ''} onChange={(v) => updateField('blog_description', v)} type="textarea" />
        <Field label="博客地址" value={settings.blog_url || ''} onChange={(v) => updateField('blog_url', v)} />
        <Field label="每页文章数" value={settings.posts_per_page || '12'} onChange={(v) => updateField('posts_per_page', v)} />
      </div>

      {/* Comments */}
      <div className="bg-canvas rounded-lg border border-hairline p-lg space-y-md">
        <h3 className="text-title-sm text-ink">评论设置</h3>
        <Toggle label="启用评论" checked={settings.enable_comments !== 'false'} onChange={(v) => updateField('enable_comments', v ? 'true' : 'false')} />
        <Toggle label="评论审核" checked={settings.comment_moderation !== 'false'} onChange={(v) => updateField('comment_moderation', v ? 'true' : 'false')} />
      </div>

      {/* Analytics */}
      <div className="bg-canvas rounded-lg border border-hairline p-lg space-y-md">
        <h3 className="text-title-sm text-ink">数据分析</h3>
        <Toggle label="启用数据统计" checked={settings.enable_analytics !== 'false'} onChange={(v) => updateField('enable_analytics', v ? 'true' : 'false')} />
      </div>

      {/* Content */}
      <div className="bg-canvas rounded-lg border border-hairline p-lg space-y-md">
        <h3 className="text-title-sm text-ink">内容设置</h3>
        <Field label="关于页面内容" value={settings.about_content || ''} onChange={(v) => updateField('about_content', v)} type="textarea" rows={4} />
        <Field label="页脚文本" value={settings.footer_text || ''} onChange={(v) => updateField('footer_text', v)} />
      </div>

      {/* Social */}
      <div className="bg-canvas rounded-lg border border-hairline p-lg space-y-md">
        <h3 className="text-title-sm text-ink">社交链接</h3>
        <Field label="GitHub" value={settings.social_github || ''} onChange={(v) => updateField('social_github', v)} placeholder="https://github.com/..." />
        <Field label="Twitter" value={settings.social_twitter || ''} onChange={(v) => updateField('social_twitter', v)} placeholder="https://twitter.com/..." />
      </div>

      {/* Save */}
      <div className="flex items-center gap-md">
        <button onClick={handleSave} className="btn-primary" disabled={saving}>
          {saving ? '保存中...' : '保存设置'}
        </button>
        {message && <span className="text-sm text-success">{message}</span>}
      </div>
    </div>
  );
}

function Field({
  label, value, onChange, type = 'text', placeholder, rows,
}: {
  label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; rows?: number;
}) {
  return (
    <div>
      <label className="block text-sm text-muted mb-xs">{label}</label>
      {type === 'textarea' ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input-text min-h-[80px]"
          placeholder={placeholder}
          rows={rows}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="input-text"
          placeholder={placeholder}
        />
      )}
    </div>
  );
}

function Toggle({
  label, checked, onChange,
}: {
  label: string; checked: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="text-sm text-ink-body">{label}</span>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-10 h-6 rounded-full transition-colors ${checked ? 'bg-primary' : 'bg-canvas-strong'}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-4' : ''}`}
        />
      </button>
    </label>
  );
}
