import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth, apiError, apiSuccess } from '@/lib/api-utils';
import { z } from 'zod';

const commentSchema = z.object({
  post_slug: z.string().min(1),
  parent_id: z.number().nullable().optional(),
  author_name: z.string().min(1).max(100),
  author_email: z.string().email().optional().or(z.literal('')),
  content: z.string().min(1).max(5000),
});

// POST /api/comments — submit a comment (public)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = commentSchema.safeParse(body);
    if (!parsed.success) {
      return apiError(parsed.error.issues.map((i) => i.message).join(', '));
    }

    const db = getDb();
    const post = db.prepare('SELECT id FROM posts WHERE slug = ? AND status = ?').get(parsed.data.post_slug, 'published') as any;
    if (!post) return apiError('Post not found', 404);

    // Check if auto-approve or moderation
    const moderation = db.prepare("SELECT value FROM settings WHERE key = 'comment_moderation'").get() as any;
    const status = moderation?.value === 'true' ? 'pending' : 'approved';

    db.prepare(`
      INSERT INTO comments (post_id, parent_id, author_name, author_email, content, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      post.id,
      parsed.data.parent_id || null,
      parsed.data.author_name,
      parsed.data.author_email || null,
      parsed.data.content,
      status
    );

    return apiSuccess({ message: status === 'pending' ? 'Comment awaiting moderation' : 'Comment published' }, 201);
  } catch (e) {
    return apiError('Failed to submit comment', 500);
  }
}

// GET /api/comments — list comments (public for post, admin for all)
export async function GET(req: NextRequest) {
  const db = getDb();
  const { searchParams } = new URL(req.url);
  const postSlug = searchParams.get('post_slug');
  const status = searchParams.get('status');

  if (postSlug) {
    const post = db.prepare('SELECT id FROM posts WHERE slug = ?').get(postSlug) as any;
    if (!post) return apiError('Post not found', 404);
    const comments = db.prepare(
      "SELECT * FROM comments WHERE post_id = ? AND status = 'approved' ORDER BY created_at ASC"
    ).all(post.id);
    return apiSuccess(comments);
  }

  // Admin: all comments
  let where = 'WHERE 1=1';
  const params: any[] = [];
  if (status) {
    where += ' AND c.status = ?';
    params.push(status);
  }

  const comments = db.prepare(`
    SELECT c.*, p.title as post_title, p.slug as post_slug
    FROM comments c JOIN posts p ON p.id = c.post_id
    ${where} ORDER BY c.created_at DESC LIMIT 100
  `).all(...params);
  return apiSuccess(comments);
}
