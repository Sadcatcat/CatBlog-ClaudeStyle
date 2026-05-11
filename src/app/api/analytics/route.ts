import { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';
import { trackEvent, getPostAnalytics, getSiteAnalytics } from '@/lib/analytics';
import { requireAuth, apiError, apiSuccess } from '@/lib/api-utils';
import { getAuthUser } from '@/lib/api-utils';

// POST /api/analytics — track an event (public)
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { post_slug, event_type, session_id, referrer } = body;

    if (!post_slug || !event_type || !session_id) {
      return apiError('post_slug, event_type, and session_id are required');
    }

    const db = getDb();
    const post = db.prepare('SELECT id FROM posts WHERE slug = ?').get(post_slug) as any;
    if (!post) return apiError('Post not found', 404);

    trackEvent({
      post_id: post.id,
      event_type,
      session_id,
      referrer: referrer || req.headers.get('referer') || undefined,
      user_agent: req.headers.get('user-agent') || undefined,
    });

    return apiSuccess({ tracked: true });
  } catch (e) {
    return apiError('Failed to track event', 500);
  }
}

// GET /api/analytics — get site or post analytics (auth required)
export const GET = requireAuth(async (req, _ctx, _user) => {
  const { searchParams } = new URL(req.url);
  const postSlug = searchParams.get('post_slug');
  const days = parseInt(searchParams.get('days') || '30');

  try {
    if (postSlug) {
      const db = getDb();
      const post = db.prepare('SELECT id FROM posts WHERE slug = ?').get(postSlug) as any;
      if (!post) return apiError('Post not found', 404);
      return apiSuccess(getPostAnalytics(post.id));
    }

    return apiSuccess(getSiteAnalytics(days));
  } catch (e) {
    return apiError('Failed to fetch analytics', 500);
  }
});
