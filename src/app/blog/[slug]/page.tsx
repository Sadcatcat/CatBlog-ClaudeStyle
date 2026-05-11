/**
 * Blog Post Detail — Warm editorial reading experience
 * Analytics tracking, comments, previous/next navigation
 */

import { getDb } from '@/lib/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AnalyticsTracker } from '@/components/AnalyticsTracker';
import { CommentSection } from '@/components/CommentSection';
import { Metadata } from 'next';

interface Props {
  params: { slug: string };
}

async function getPost(slug: string) {
  const db = getDb();

  const post = db.prepare(`
    SELECT p.*, c.name as category_name, c.slug as category_slug
    FROM posts p LEFT JOIN categories c ON c.id = p.category_id
    WHERE p.slug = ? AND p.status = 'published'
  `).get(slug) as any;

  if (!post) return null;

  const tags = db.prepare(
    'SELECT t.* FROM tags t JOIN post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ?'
  ).all(post.id);

  // Previous and next posts
  const prev = db.prepare(
    "SELECT title, slug FROM posts WHERE status = 'published' AND published_at < ? ORDER BY published_at DESC LIMIT 1"
  ).get(post.published_at);

  const next = db.prepare(
    "SELECT title, slug FROM posts WHERE status = 'published' AND published_at > ? ORDER BY published_at ASC LIMIT 1"
  ).get(post.published_at);

  // Related posts (same category)
  const related = db.prepare(`
    SELECT title, slug, excerpt, published_at FROM posts
    WHERE status = 'published' AND category_id = ? AND id != ?
    ORDER BY published_at DESC LIMIT 3
  `).all(post.category_id, post.id);

  return { ...post, tags, prev, next, related };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPost(params.slug);
  if (!post) return { title: '文章未找到' };

  return {
    title: post.seo_title || post.title,
    description: post.seo_description || post.excerpt || '',
    openGraph: {
      title: post.seo_title || post.title,
      description: post.seo_description || post.excerpt || '',
      type: 'article',
      publishedTime: post.published_at,
    },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const post = await getPost(params.slug);
  if (!post) notFound();

  const date = post.published_at
    ? new Date(post.published_at).toLocaleDateString('zh-CN', {
        year: 'numeric', month: 'long', day: 'numeric',
      })
    : '';

  // Render markdown to HTML (simplified — for production, use a proper markdown library)
  function renderMarkdown(content: string): string {
    // Basic markdown rendering for demo purposes
    // In production, use react-markdown or unified/remark pipeline
    let html = content
      // Headers
      .replace(/^### (.+)$/gm, '<h4>$1</h4>')
      .replace(/^## (.+)$/gm, '<h3>$1</h3>')
      .replace(/^# (.+)$/gm, '<h2>$1</h2>')
      // Bold and italic
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      // Links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      // Images
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="rounded-lg max-w-full my-lg" />')
      // Code blocks
      .replace(/```(\w*)\n([\s\S]*?)```/g, '<pre class="bg-surface-dark text-on-dark rounded-lg p-lg my-lg overflow-x-auto"><code>$2</code></pre>')
      // Inline code
      .replace(/`([^`]+)`/g, '<code class="font-mono text-sm bg-canvas-card rounded px-1.5 py-0.5">$1</code>')
      // Blockquotes
      .replace(/^> (.+)$/gm, '<blockquote class="border-l-[3px] border-primary pl-lg my-lg italic text-muted">$1</blockquote>')
      // Horizontal rules
      .replace(/^---$/gm, '<hr class="divider my-xl" />')
      // Paragraphs (must be last)
      .replace(/\n\n+/g, '</p><p class="mb-md text-body-md">')
      // Lists
      .replace(/^- (.+)$/gm, '<li class="mb-xs text-body-md list-disc ml-lg">$1</li>')
      .replace(/^\d+\. (.+)$/gm, '<li class="mb-xs text-body-md list-decimal ml-lg">$1</li>');

    return `<p class="mb-md text-body-md">${html}</p>`;
  }

  return (
    <>
      <AnalyticsTracker postSlug={post.slug} />

      <article className="band-canvas">
        {/* Post header */}
        <header className="section-py pb-0">
          <div className="container-content max-w-3xl">
            {/* Breadcrumb */}
            <div className="flex items-center gap-xs text-sm text-muted mb-lg">
              <Link href="/blog" className="text-muted hover:text-ink no-underline">博客</Link>
              <span>/</span>
              {post.category_name && (
                <>
                  <Link href={`/blog?category=${post.category_slug}`} className="text-muted hover:text-ink no-underline">
                    {post.category_name}
                  </Link>
                  <span>/</span>
                </>
              )}
              <span className="text-ink truncate">{post.title}</span>
            </div>

            {post.category_name && (
              <span className="badge mb-md inline-block">{post.category_name}</span>
            )}

            <h1 className="animate-fade-in">{post.title}</h1>

            {post.excerpt && (
              <p className="mt-lg text-title-md text-muted animate-stagger-1 opacity-0" style={{ animationFillMode: 'forwards' }}>
                {post.excerpt}
              </p>
            )}

            <div className="mt-xl flex flex-wrap items-center gap-md text-sm text-muted animate-stagger-2 opacity-0" style={{ animationFillMode: 'forwards' }}>
              {date && <time dateTime={post.published_at}>{date}</time>}
              {post.tags?.length > 0 && (
                <div className="flex flex-wrap gap-xs">
                  {post.tags.map((tag: any) => (
                    <Link
                      key={tag.id}
                      href={`/blog?tag=${tag.slug}`}
                      className="text-xs text-muted-soft hover:text-primary no-underline transition-colors"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Post content */}
        <section className="py-xl">
          <div className="container-content max-w-3xl">
            <div
              className="prose-warm"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(post.content) }}
            />
          </div>
        </section>

        {/* Post footer — nav & share */}
        <footer className="pb-section">
          <div className="container-content max-w-3xl">
            <div className="divider pt-xl">
              <div className="flex flex-wrap justify-between gap-lg">
                <div>
                  {post.prev && (
                    <Link href={`/blog/${post.prev.slug}`} className="text-sm text-muted hover:text-primary no-underline transition-colors">
                      &larr; {post.prev.title}
                    </Link>
                  )}
                </div>
                <div>
                  {post.next && (
                    <Link href={`/blog/${post.next.slug}`} className="text-sm text-muted hover:text-primary no-underline transition-colors">
                      {post.next.title} &rarr;
                    </Link>
                  )}
                </div>
              </div>
            </div>

            {/* Related posts */}
            {post.related?.length > 0 && (
              <div className="mt-xxl">
                <h3 className="mb-lg">相关文章</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-lg">
                  {post.related.map((r: any) => (
                    <Link
                      key={r.slug}
                      href={`/blog/${r.slug}`}
                      className="card-feature no-underline block group"
                    >
                      <h4 className="text-title-sm text-ink group-hover:text-primary transition-colors line-clamp-2">
                        {r.title}
                      </h4>
                      {r.excerpt && (
                        <p className="mt-sm text-body-sm text-muted line-clamp-1">{r.excerpt}</p>
                      )}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </footer>
      </article>

      {/* Comments */}
      <CommentSection postSlug={post.slug} />
    </>
  );
}
