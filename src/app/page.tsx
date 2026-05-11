/**
 * 首页 — DESIGN.md `hero-band` + 交替表面节奏
 * 奶油色画布英雄区 → 文章卡片网格 → 深色 CTA 横幅
 */

import Link from 'next/link';
import { getDb } from '@/lib/db';
import { getSettings } from '@/lib/settings';

async function getHomeData() {
  const db = getDb();
  const featuredPosts = db.prepare(`
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM posts p LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.status = 'published' AND p.is_featured = 1
    ORDER BY p.published_at DESC LIMIT 3
  `).all() as any[];

  const recentPosts = db.prepare(`
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM posts p LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.status = 'published'
    ORDER BY p.published_at DESC LIMIT 6
  `).all() as any[];

  const categories = db.prepare(`
    SELECT c.*, COUNT(p.id) as post_count
    FROM categories c LEFT JOIN posts p ON p.category_id = c.id AND p.status = 'published'
    GROUP BY c.id HAVING post_count > 0
  `).all() as any[];

  const totalPosts = (db.prepare("SELECT COUNT(*) as cnt FROM posts WHERE status = 'published'").get() as any).cnt;

  const tagStmt = db.prepare(
    'SELECT t.id, t.name, t.slug FROM tags t JOIN post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ?'
  );

  return {
    featuredPosts: featuredPosts.map((p: any) => ({ ...p, tags: tagStmt.all(p.id) })),
    recentPosts: recentPosts.map((p: any) => ({ ...p, tags: tagStmt.all(p.id) })),
    categories,
    totalPosts,
  };
}

export default async function HomePage() {
  const { featuredPosts, recentPosts, categories, totalPosts } = await getHomeData();
  const s = getSettings();
  const blogDesc = s.blog_description || '一个记录技术与生活的个人博客。用心写作，温暖设计。';

  return (
    <>
      {/* ── 英雄区 — 奶油色画布, serif 标题, 编辑气质 ── */}
      <section className="section-py band-canvas">
        <div className="container-content">
          <div className="max-w-3xl">
            <h1 className="animate-fade-in">
              文字如墨，<br />
              <span className="text-primary">温润有光。</span>
            </h1>
            <p className="mt-lg text-body-md text-ink-body max-w-xl animate-stagger-1 opacity-0" style={{ animationFillMode: 'forwards' }}>
              {blogDesc}
            </p>
            <div className="flex items-center gap-md mt-xl animate-stagger-2 opacity-0" style={{ animationFillMode: 'forwards' }}>
              <Link href="/blog" className="btn-primary">浏览博客</Link>
              <Link href="/about" className="btn-text">了解更多 &rarr;</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── 统计栏 — 淡奶油色 ── */}
      <section className="py-xl border-y border-hairline-soft bg-canvas-soft">
        <div className="container-content flex flex-wrap gap-xxl">
          <div>
            <p className="font-display text-display-md text-ink">{totalPosts}</p>
            <p className="text-sm text-muted mt-xs">已发布文章</p>
          </div>
          <div>
            <p className="font-display text-display-md text-ink">{categories.length}</p>
            <p className="text-sm text-muted mt-xs">探索主题</p>
          </div>
          <div>
            <p className="font-display text-display-md text-ink">{new Date().getFullYear()}</p>
            <p className="text-sm text-muted mt-xs">写作始于</p>
          </div>
        </div>
      </section>

      {/* ── 精选文章 — 奶油卡片网格 ── */}
      {featuredPosts.length > 0 && (
        <section className="section-py band-canvas">
          <div className="container-content">
            <h2 className="mb-xl">精选推荐</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-xl">
              {featuredPosts.map((post: any) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="card-feature group no-underline block hover:shadow-sm transition-shadow"
                >
                  {post.cover_image && (
                    <div className="mb-lg -mx-xl -mt-xl overflow-hidden rounded-t-lg">
                      <div className="aspect-[16/10] bg-canvas-strong" />
                    </div>
                  )}
                  <div className="flex items-center gap-xs mb-sm">
                    {post.category_name && (
                      <span className="badge">{post.category_name}</span>
                    )}
                  </div>
                  <h3 className="text-title-lg text-ink group-hover:text-primary transition-colors">
                    {post.title}
                  </h3>
                  {post.excerpt && (
                    <p className="mt-sm text-body-sm text-muted line-clamp-2">
                      {post.excerpt}
                    </p>
                  )}
                  <div className="mt-md flex items-center gap-sm">
                    <span className="text-xs text-muted-soft">
                      {post.published_at ? new Date(post.published_at).toLocaleDateString('zh-CN', {
                        year: 'numeric', month: 'long', day: 'numeric',
                      }) : ''}
                    </span>
                    {post.tags?.slice(0, 2).map((tag: any) => (
                      <span key={tag.id} className="text-xs text-muted-soft">#{tag.name}</span>
                    ))}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 最近文章 ── */}
      <section className="section-py band-canvas-soft">
        <div className="container-content">
          <div className="flex items-center justify-between mb-xl">
            <h2>最新文章</h2>
            <Link href="/blog" className="btn-text">查看全部 &rarr;</Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg">
            {recentPosts.map((post: any) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="bg-canvas rounded-lg p-lg border border-hairline hover:border-hairline-soft hover:shadow-sm transition-all no-underline block group"
              >
                <h3 className="text-title-sm text-ink group-hover:text-primary transition-colors line-clamp-2">
                  {post.title}
                </h3>
                {post.excerpt && (
                  <p className="mt-sm text-body-sm text-muted line-clamp-2">{post.excerpt}</p>
                )}
                <div className="mt-md flex items-center justify-between">
                  <span className="text-xs text-muted-soft">
                    {post.published_at ? new Date(post.published_at).toLocaleDateString('zh-CN', {
                      month: 'short', day: 'numeric',
                    }) : ''}
                  </span>
                  {post.category_name && (
                    <span className="badge text-xs">{post.category_name}</span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── 分类浏览 — 深色表面 ── */}
      {categories.length > 0 && (
        <section className="section-py band-dark">
          <div className="container-content">
            <h2 className="text-on-dark mb-xl">按主题浏览</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-md">
              {categories.map((cat: any) => (
                <Link
                  key={cat.id}
                  href={`/blog?category=${cat.slug}`}
                  className="bg-surface-dark-elevated rounded-lg p-lg text-on-dark no-underline hover:bg-surface-dark-soft transition-colors group"
                >
                  <p className="text-title-sm">{cat.name}</p>
                  <p className="mt-sm text-sm text-on-dark-soft">
                    {cat.post_count} 篇文章
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA 横幅 — 珊瑚色全宽 ── */}
      <section className="section-py band-coral">
        <div className="container-content text-center">
          <h2 className="text-on-primary">开始阅读</h2>
          <p className="mt-md text-on-primary/90 text-body-md max-w-lg mx-auto">
            翻开存档，每一篇文章都是一次对话的开始。
          </p>
          <div className="mt-xl">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 bg-on-primary text-primary font-medium rounded-md h-10 px-5 text-sm hover:bg-canvas transition-colors"
            >
              浏览全部文章
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
