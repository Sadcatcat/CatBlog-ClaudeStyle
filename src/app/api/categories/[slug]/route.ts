import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth, apiError, apiSuccess } from '@/lib/api-utils';
import slugify from 'slugify';

export const PUT = requireAuth(async (req, { params }, _user) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM categories WHERE slug = ?').get(params.slug) as any;
  if (!existing) return apiError('Category not found', 404);

  const { name, description } = await req.json();
  const updates: string[] = [];
  const values: any[] = [];

  if (name) {
    const newSlug = slugify(name, { lower: true, strict: true });
    updates.push('name = ?', 'slug = ?');
    values.push(name, newSlug);
  }
  if (description !== undefined) {
    updates.push('description = ?');
    values.push(description);
  }

  if (updates.length === 0) return apiError('No fields to update');
  values.push(existing.id);
  db.prepare(`UPDATE categories SET ${updates.join(', ')} WHERE id = ?`).run(...values);

  const updated = db.prepare('SELECT * FROM categories WHERE id = ?').get(existing.id);
  return apiSuccess(updated);
});

export const DELETE = requireAuth(async (req, { params }, _user) => {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM categories WHERE slug = ?').get(params.slug) as any;
  if (!existing) return apiError('Category not found', 404);
  db.prepare('DELETE FROM categories WHERE id = ?').run(existing.id);
  return apiSuccess({ deleted: true });
});
