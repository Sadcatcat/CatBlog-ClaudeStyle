import { NextRequest, NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth, apiError, apiSuccess } from '@/lib/api-utils';
import slugify from 'slugify';

// GET /api/posts/[slug] — single post
export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const db = getDb();
    const post = db.prepare(`
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ?
    `).get(params.slug) as any;

    if (!post) {
      return apiError('Post not found', 404);
    }

    const tags = db.prepare(`
      SELECT t.id, t.name, t.slug FROM tags t
      JOIN post_tags pt ON pt.tag_id = t.id
      WHERE pt.post_id = ?
    `).all(post.id);

    return NextResponse.json({ ...post, tags });
  } catch (e) {
    return apiError('Failed to fetch post', 500);
  }
}

// PUT /api/posts/[slug] — update post (auth required)
export const PUT = requireAuth(async (req, { params }, _user) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT * FROM posts WHERE slug = ?').get(params.slug) as any;
    if (!existing) {
      return apiError('Post not found', 404);
    }

    const body = await req.json();
    const data = body as Record<string, any>;

    // Build dynamic update
    const allowedFields = [
      'title', 'content', 'excerpt', 'cover_image', 'category_id',
      'status', 'is_featured', 'seo_title', 'seo_description', 'og_image',
    ];

    const updates: string[] = [];
    const values: any[] = [];

    for (const field of allowedFields) {
      if (data[field] !== undefined) {
        updates.push(`${field} = ?`);
        values.push(data[field]);
      }
    }

    // Handle slug change
    if (data.title && data.title !== existing.title) {
      let newSlug = slugify(data.title, { lower: true, strict: true });
      const dup = db.prepare('SELECT id FROM posts WHERE slug = ? AND id != ?').get(newSlug, existing.id);
      if (dup) {
        newSlug = `${newSlug}-${Date.now().toString(36)}`;
      }
      updates.push('slug = ?');
      values.push(newSlug);
    }

    // Handle publish state change
    if (data.status === 'published' && existing.status !== 'published') {
      updates.push('published_at = ?');
      values.push(new Date().toISOString());
    }

    if (updates.length === 0) {
      return apiError('No fields to update');
    }

    updates.push("updated_at = datetime('now')");
    values.push(existing.id);

    db.prepare(`UPDATE posts SET ${updates.join(', ')} WHERE id = ?`).run(...values);

    // Sync tags if provided
    if (data.tag_ids) {
      db.prepare('DELETE FROM post_tags WHERE post_id = ?').run(existing.id);
      if (data.tag_ids.length > 0) {
        const insert = db.prepare('INSERT OR IGNORE INTO post_tags (post_id, tag_id) VALUES (?, ?)');
        for (const tagId of data.tag_ids) {
          insert.run(existing.id, tagId);
        }
      }
    }

    const updated = db.prepare(`
      SELECT p.*, c.name as category_name FROM posts p
      LEFT JOIN categories c ON c.id = p.category_id
      WHERE p.id = ?
    `).get(existing.id);

    return apiSuccess(updated);
  } catch (e) {
    return apiError('Failed to update post', 500);
  }
});

// DELETE /api/posts/[slug] — delete post (auth required)
export const DELETE = requireAuth(async (req, { params }, _user) => {
  try {
    const db = getDb();
    const existing = db.prepare('SELECT id FROM posts WHERE slug = ?').get(params.slug) as any;
    if (!existing) {
      return apiError('Post not found', 404);
    }

    db.prepare('DELETE FROM posts WHERE id = ?').run(existing.id);
    return apiSuccess({ deleted: true });
  } catch (e) {
    return apiError('Failed to delete post', 500);
  }
});
