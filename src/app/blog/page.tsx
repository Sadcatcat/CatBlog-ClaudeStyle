/**
 * 博客列表页 — 温暖的编辑风格网格, 支持分类/标签/搜索筛选
 */

import Link from 'next/link';
import { getDb } from '@/lib/db';
import { getSettings } from '@/lib/settings';

export const metadata = {
  title: '博客',
  description: '浏览所有文章',
};

export default async function BlogPage({
  searchParams,
}: {
  searchParams: { category?: string; tag?: string; search?: string; page?: string };
}) {
  const db = getDb();
  const s = getSettings();
  const { category, tag, search, page: pageStr } = searchParams;
  const page = Math.max(1, parseInt(pageStr || '1'));
  const limit = Math.max(1, parseInt(s.posts_per_page || '12'));

  let where = "WHERE p.status = 'published'";
  const params: any[] = [];

  if (category) {
    where += ' AND c.slug = ?';
    params.push(category);
  }
  if (tag) {
    where += ' AND t.slug = ?';
    params.push(tag);
  }
  if (search) {
    where += ' AND (p.title LIKE ? OR p.excerpt LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  const offset = (page - 1) * limit;

  let joinClause = 'LEFT JOIN categories c ON c.id = p.category_id';
  if (tag) {
    joinClause += ' JOIN post_tags pt ON pt.post_id = p.id JOIN tags t ON t.id = pt.tag_id';
  }

  const total = (db.prepare(`SELECT COUNT(DISTINCT p.id) as cnt FROM posts p ${joinClause} ${where}`).get(...params) as any).cnt;

  const posts = db.prepare(`
    SELECT DISTINCT p.*, c.name as category_name, c.slug as category_slug
    FROM posts p ${joinClause} ${where}
    ORDER BY p.published_at DESC LIMIT ? OFFSET ?
  `).all(...params, limit, offset) as any[];

  const categories = db.prepare(
    "SELECT c.*, COUNT(p.id) as post_count FROM categories c LEFT JOIN posts p ON p.category_id = c.id AND p.status = 'published' GROUP BY c.id HAVING post_count > 0"
  ).all() as any[];

  const tags = db.prepare(
    "SELECT t.*, COUNT(pt.post_id) as post_count FROM tags t JOIN post_tags pt ON pt.tag_id = t.id JOIN posts p ON p.id = pt.post_id AND p.status = 'published' GROUP BY t.id ORDER BY post_count DESC LIMIT 20"
  ).all() as any[];

  const tagStmt = db.prepare('SELECT t.id, t.name, t.slug FROM tags t JOIN post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ?');
  const postsWithTags = posts.map((p: any) => ({ ...p, tags: tagStmt.all(p.id) }));

  const totalPages = Math.ceil(total / limit);

  // 拼接查询参数字符串
  const queryStr = (extra: Record<string, string>) => {
    const sp = new URLSearchParams({ category: category || '', tag: tag || '', search: search || '', page: String(page), ...extra });
    Array.from(sp.keys()).forEach(k => { if (!sp.get(k)) sp.delete(k); });
    return sp.toString();
  };

  return (
    <div className="band-canvas">
      {/* 头部 */}
      <section className="section-py pb-0">
        <div className="container-content">
          <h1 className="animate-fade-in">博客</h1>
          <p className="mt-md text-body-md text-muted max-w-lg animate-stagger-1 opacity-0" style={{ animationFillMode: 'forwards' }}>
            {category || tag || search
              ? `筛选结果 — 找到 ${total} 篇文章`
              : '关于技术、生活与思考 — 记录和分享一切有趣的事物。'}
          </p>
        </div>
      </section>

      {/* 筛选器 */}
      <section className="py-xl">
        <div className="container-content">
          {/* 分类标签 */}
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-xs mb-lg">
              <Link
                href="/blog"
                className={`tab-category ${!category ? 'tab-category-active' : ''}`}
              >
                全部
              </Link>
              {categories.map((cat: any) => (
                <Link
                  key={cat.id}
                  href={`/blog?category=${cat.slug}`}
                  className={`tab-category ${category === cat.slug ? 'tab-category-active' : ''}`}
                >
                  {cat.name} ({cat.post_count})
                </Link>
              ))}
            </div>
          )}

          {/* 搜索框 */}
          <form className="flex gap-sm" action="/blog" method="GET">
            <input
              type="search"
              name="search"
              defaultValue={search || ''}
              placeholder="搜索文章..."
              className="input-text max-w-sm"
            />
            <button type="submit" className="btn-primary">搜索</button>
            {search && (
              <Link href="/blog" className="btn-secondary">清除</Link>
            )}
            {category && <input type="hidden" name="category" value={category} />}
            {tag && <input type="hidden" name="tag" value={tag} />}
          </form>

          {/* 当前标签筛选 */}
          {tag && (
            <div className="mt-md flex items-center gap-sm">
              <span className="text-sm text-muted">标签筛选:</span>
              <span className="badge-coral">{tag}</span>
              <Link href="/blog" className="text-sm text-primary hover:text-primary-active">&times; 清除</Link>
            </div>
          )}

          {/* 标签云 */}
          {tags.length > 0 && (
            <div className="mt-lg flex flex-wrap gap-xs">
              {tags.map((t: any) => (
                <Link
                  key={t.id}
                  href={`/blog?tag=${t.slug}`}
                  className={`text-xs px-2.5 py-1 rounded-pill border transition-colors no-underline
                    ${tag === t.slug
                      ? 'bg-primary text-on-primary border-primary'
                      : 'bg-canvas text-muted border-hairline hover:border-primary hover:text-primary'
                    }`}
                >
                  {t.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 文章网格 */}
      <section className="pb-section">
        <div className="container-content">
          {posts.length === 0 ? (
            <div className="text-center py-xxl">
              <p className="text-title-lg text-muted">没有找到文章</p>
              <p className="mt-sm text-body-md text-muted-soft">试试换个关键词或筛选条件。</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-xl">
                {postsWithTags.map((post: any) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="card-feature no-underline block group hover:shadow-sm transition-shadow"
                  >
                    <div className="mb-lg -mx-xl -mt-xl overflow-hidden rounded-t-lg">
                      <div className="aspect-[16/10] bg-canvas-strong rounded-t-lg flex items-center justify-center">
                        <span className="font-display text-display-md text-muted-soft/30">
                          {post.title.charAt(0)}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-xs mb-sm">
                      {post.category_name && <span className="badge">{post.category_name}</span>}
                    </div>
                    <h3 className="text-title-lg text-ink group-hover:text-primary transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="mt-sm text-body-sm text-muted line-clamp-2">{post.excerpt}</p>
                    )}
                    <div className="mt-md flex items-center justify-between">
                      <span className="text-xs text-muted-soft">
                        {post.published_at ? new Date(post.published_at).toLocaleDateString('zh-CN', {
                          year: 'numeric', month: 'short', day: 'numeric',
                        }) : ''}
                      </span>
                      <span className="text-sm text-primary group-hover:translate-x-1 transition-transform">
                        &rarr;
                      </span>
                    </div>
                  </Link>
                ))}
              </div>

              {/* 分页 */}
              {totalPages > 1 && (
                <div className="mt-xxl flex justify-center gap-sm">
                  {page > 1 && (
                    <Link
                      href={`/blog?${queryStr({ page: String(page - 1) })}`}
                      className="btn-secondary"
                    >
                      &larr; 上一页
                    </Link>
                  )}
                  <span className="flex items-center px-md text-sm text-muted">
                    第 {page} 页 / 共 {totalPages} 页
                  </span>
                  {page < totalPages && (
                    <Link
                      href={`/blog?${queryStr({ page: String(page + 1) })}`}
                      className="btn-secondary"
                    >
                      下一页 &rarr;
                    </Link>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
