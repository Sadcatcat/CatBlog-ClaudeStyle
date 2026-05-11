/**
 * Admin Analytics — Site and per-post analytics dashboard
 */

'use client';

import { useState, useEffect } from 'react';

interface SiteStats {
  overview: {
    total_views: number;
    total_uv: number;
    total_reads: number;
    posts_with_views: number;
  };
  topPosts: Array<{ id: number; title: string; slug: string; total_views: number }>;
  daily: Array<{ date: string; views: number; unique_visitors: number }>;
}

export default function AdminAnalyticsPage() {
  const [stats, setStats] = useState<SiteStats | null>(null);
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics?days=${days}`)
      .then((r) => r.json())
      .then(setStats)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [days]);

  if (loading) return <p className="text-sm text-muted">加载数据中...</p>;
  if (!stats) return <p className="text-sm text-error">加载数据失败</p>;

  const maxDailyViews = Math.max(1, ...stats.daily.map((d) => d.views));

  return (
    <div className="space-y-xl">
      {/* Summary cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-lg">
        <StatCard label="总浏览" value={stats.overview?.total_views || 0} />
        <StatCard label="独立访客" value={stats.overview?.total_uv || 0} />
        <StatCard label="完整阅读" value={stats.overview?.total_reads || 0} />
        <StatCard label="活跃文章" value={stats.overview?.posts_with_views || 0} />
      </div>

      {/* Time range */}
      <div className="flex gap-xs">
        {[7, 30, 90].map((d) => (
          <button
            key={d}
            onClick={() => setDays(d)}
            className={`tab-category ${days === d ? 'tab-category-active' : ''}`}
          >
            {d} 天
          </button>
        ))}
      </div>

      {/* Bar chart (simple CSS) */}
      <div className="bg-canvas rounded-lg border border-hairline p-lg">
        <h3 className="text-title-sm text-ink mb-lg">每日浏览</h3>
        <div className="flex items-end gap-1 h-40">
          {stats.daily.map((d) => {
            const height = (d.views / maxDailyViews) * 100;
            return (
              <div key={d.date} className="flex-1 flex flex-col items-center gap-xs min-w-0">
                <span className="text-[10px] text-muted-soft">{d.views || ''}</span>
                <div
                  className="w-full bg-primary/30 rounded-t-sm hover:bg-primary/60 transition-colors min-h-[2px]"
                  style={{ height: `${Math.max(height, 2)}%` }}
                  title={`${d.date}: ${d.views} views`}
                />
                <span className="text-[9px] text-muted-soft truncate w-full text-center">
                  {d.date.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top posts table */}
      {stats.topPosts?.length > 0 && (
        <div className="bg-canvas rounded-lg border border-hairline">
          <div className="px-lg py-md border-b border-hairline-soft">
            <h3 className="text-title-sm text-ink">热门文章</h3>
          </div>
          <div className="divide-y divide-hairline-soft">
            {stats.topPosts.slice(0, 10).map((post, i) => (
              <div key={post.id} className="flex items-center justify-between px-lg py-md">
                <div className="flex items-center gap-md min-w-0">
                  <span className="text-sm text-muted-soft w-6">{i + 1}</span>
                  <span className="text-sm text-ink truncate">{post.title}</span>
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
