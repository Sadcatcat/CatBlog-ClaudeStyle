import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth, apiError, apiSuccess } from '@/lib/api-utils';
import slugify from 'slugify';

export async function GET() {
  const db = getDb();
  const tags = db.prepare(
    'SELECT t.*, COUNT(pt.post_id) as post_count FROM tags t LEFT JOIN post_tags pt ON pt.tag_id = t.id LEFT JOIN posts p ON p.id = pt.post_id AND p.status = ? GROUP BY t.id ORDER BY post_count DESC'
  ).all('published');
  return apiSuccess(tags);
}

export const POST = requireAuth(async (req, _ctx, _user) => {
  try {
    const { name } = await req.json();
    if (!name) return apiError('Name required');

    const slug = slugify(name, { lower: true, strict: true });
    const db = getDb();

    const existing = db.prepare('SELECT id FROM tags WHERE slug = ?').get(slug);
    if (existing) return apiError('Tag already exists', 409);

    db.prepare('INSERT INTO tags (name, slug) VALUES (?, ?)').run(name, slug);
    const tag = db.prepare('SELECT * FROM tags WHERE slug = ?').get(slug);
    return apiSuccess(tag, 201);
  } catch (e) {
    return apiError('Failed to create tag', 500);
  }
});
