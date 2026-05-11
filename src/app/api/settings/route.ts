import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { requireAuth, apiError, apiSuccess } from '@/lib/api-utils';

export const dynamic = 'force-dynamic';

// GET /api/settings — public settings
export async function GET() {
  const db = getDb();
  const rows = db.prepare('SELECT key, value FROM settings').all() as any[];
  const settings: Record<string, string> = {};
  for (const row of rows) {
    settings[row.key] = row.value;
  }
  return apiSuccess(settings);
}

// PUT /api/settings — update settings (auth required)
export const PUT = requireAuth(async (req, _ctx, _user) => {
  try {
    const db = getDb();
    const body = await req.json();

    if (typeof body !== 'object' || !body) {
      return apiError('Body must be an object of key-value pairs');
    }

    const upsert = db.prepare(
      "INSERT INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now')) ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')"
    );

    for (const [key, value] of Object.entries(body)) {
      if (typeof value === 'string') {
        upsert.run(key, value);
      }
    }

    // Return updated settings
    const rows = db.prepare('SELECT key, value FROM settings').all() as any[];
    const settings: Record<string, string> = {};
    for (const row of rows) {
      settings[row.key] = row.value;
    }
    return apiSuccess(settings);
  } catch (e) {
    return apiError('Failed to update settings', 500);
  }
});
