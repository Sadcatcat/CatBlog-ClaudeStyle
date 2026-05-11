import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth, apiError, apiSuccess } from '@/lib/api-utils';

// PATCH /api/comments/[id] — moderate comment (auth required)
export const PATCH = requireAuth(async (req, { params }, _user) => {
  const db = getDb();
  const existing = db.prepare('SELECT * FROM comments WHERE id = ?').get(params.id) as any;
  if (!existing) return apiError('Comment not found', 404);

  const { status } = await req.json();
  if (!['approved', 'pending', 'spam'].includes(status)) {
    return apiError('Invalid status');
  }

  db.prepare('UPDATE comments SET status = ? WHERE id = ?').run(status, params.id);
  return apiSuccess({ ...existing, status });
});

// DELETE /api/comments/[id] — delete comment (auth required)
export const DELETE = requireAuth(async (req, { params }, _user) => {
  const db = getDb();
  const existing = db.prepare('SELECT id FROM comments WHERE id = ?').get(params.id) as any;
  if (!existing) return apiError('Comment not found', 404);
  db.prepare('DELETE FROM comments WHERE id = ?').run(params.id);
  return apiSuccess({ deleted: true });
});
