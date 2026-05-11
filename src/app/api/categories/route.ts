import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth, apiError, apiSuccess } from '@/lib/api-utils';
import slugify from 'slugify';

export async function GET() {
  const db = getDb();
  const categories = db.prepare(
    'SELECT c.*, COUNT(p.id) as post_count FROM categories c LEFT JOIN posts p ON p.category_id = c.id AND p.status = ? GROUP BY c.id ORDER BY c.name'
  ).all('published');
  return apiSuccess(categories);
}

export const POST = requireAuth(async (req, _ctx, _user) => {
  try {
    const { name, description } = await req.json();
    if (!name) return apiError('Name required');

    const slug = slugify(name, { lower: true, strict: true });
    const db = getDb();

    const existing = db.prepare('SELECT id FROM categories WHERE slug = ?').get(slug);
    if (existing) return apiError('Category already exists', 409);

    db.prepare('INSERT INTO categories (name, slug, description) VALUES (?, ?, ?)').run(name, slug, description || null);
    const cat = db.prepare('SELECT * FROM categories WHERE slug = ?').get(slug);
    return apiSuccess(cat, 201);
  } catch (e) {
    return apiError('Failed to create category', 500);
  }
});
