import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth, apiError, apiSuccess } from '@/lib/api-utils';
import slugify from 'slugify';
import { z } from 'zod';

const postSchema = z.object({
  title: z.string().min(1).max(200),
  content: z.string().default(''),
  excerpt: z.string().max(500).optional(),
  cover_image: z.string().optional(),
  category_id: z.number().nullable().optional(),
  tag_ids: z.array(z.number()).optional(),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  is_featured: z.boolean().default(false),
  seo_title: z.string().max(70).optional(),
  seo_description: z.string().max(160).optional(),
  og_image: z.string().optional(),
});

// GET /api/posts — list posts (public, with filters)
export async function GET(req: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = new URL(req.url);

    const page = Math.max(1, parseInt(searchParams.get('page') || '1'));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '12')));
    const category = searchParams.get('category');
    const tag = searchParams.get('tag');
    const search = searchParams.get('search');
    const status = searchParams.get('status'); // admin only
    const featured = searchParams.get('featured');

    let where = 'WHERE 1=1';
    const params: any[] = [];

    // Public API only shows published; admin can filter
    if (status) {
      where += ' AND p.status = ?';
      params.push(status);
    } else {
      where += " AND p.status = 'published'";
    }

    if (category) {
      where += ' AND c.slug = ?';
      params.push(category);
    }

    if (tag) {
      where += ' AND t.slug = ?';
      params.push(tag);
    }

    if (search) {
      where += ' AND (p.title LIKE ? OR p.excerpt LIKE ? OR p.content LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    if (featured === '1') {
      where += ' AND p.is_featured = 1';
    }

    const offset = (page - 1) * limit;

    let joinClause = 'LEFT JOIN categories c ON c.id = p.category_id';
    if (tag) {
      joinClause += ' JOIN post_tags pt2 ON pt2.post_id = p.id JOIN tags t ON t.id = pt2.tag_id';
    }

    const countSql = `SELECT COUNT(DISTINCT p.id) as total FROM posts p ${joinClause} ${where}`;
    const total = (db.prepare(countSql).get(...params) as any).total;

    const sql = `
      SELECT DISTINCT p.*, c.name as category_name, c.slug as category_slug
      FROM posts p
      ${joinClause}
      ${where}
      ORDER BY p.published_at DESC, p.created_at DESC
      LIMIT ? OFFSET ?
    `;

    const posts = db.prepare(sql).all(...params, limit, offset) as any[];

    // Fetch tags for each post
    const tagStmt = db.prepare(`
      SELECT t.id, t.name, t.slug FROM tags t
      JOIN post_tags pt ON pt.tag_id = t.id
      WHERE pt.post_id = ?
    `);

    const postsWithTags = posts.map((post) => ({
      ...post,
      tags: tagStmt.all(post.id),
    }));

    return NextResponse.json({
      posts: postsWithTags,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (e) {
    console.error('GET /api/posts error:', e);
    return apiError('Failed to fetch posts', 500);
  }
}

// POST /api/posts — create post (auth required)
export const POST = requireAuth(async (req, _ctx, _user) => {
  try {
    const body = await req.json();
    const parsed = postSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues.map((i) => i.message).join(', '));
    }

    const data = parsed.data;
    const db = getDb();

    // Generate slug
    let slug = slugify(data.title, { lower: true, strict: true });
    const existing = db.prepare('SELECT id FROM posts WHERE slug = ?').get(slug);
    if (existing) {
      slug = `${slug}-${Date.now().toString(36)}`;
    }

    const publishedAt = data.status === 'published' ? new Date().toISOString() : null;

    const result = db.prepare(`
      INSERT INTO posts (title, slug, content, excerpt, cover_image, category_id, status, is_featured, seo_title, seo_description, og_image, published_at)
      VALUES (@title, @slug, @content, @excerpt, @cover_image, @category_id, @status, @is_featured, @seo_title, @seo_description, @og_image, @published_at)
    `).run({
      title: data.title,
      slug,
      content: data.content,
      excerpt: data.excerpt || null,
      cover_image: data.cover_image || null,
      category_id: data.category_id ?? null,
      status: data.status,
      is_featured: data.is_featured ? 1 : 0,
      seo_title: data.seo_title || null,
      seo_description: data.seo_description || null,
      og_image: data.og_image || null,
      published_at: publishedAt,
    });

    const postId = result.lastInsertRowid as number;

    // Sync tags
    if (data.tag_ids && data.tag_ids.length > 0) {
      const insertTag = db.prepare('INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)');
      for (const tagId of data.tag_ids) {
        insertTag.run(postId, tagId);
      }
    }

    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(postId);
    return apiSuccess(post, 201);
  } catch (e) {
    console.error('POST /api/posts error:', e);
    return apiError('Failed to create post', 500);
  }
});
