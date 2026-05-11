/**
 * Warm Ink Blog — Analytics tracking helpers
 */

import { getDb } from './db';

export interface AnalyticsEvent {
  post_id: number;
  event_type: 'view' | 'scroll_25' | 'scroll_50' | 'scroll_75' | 'scroll_100' | 'read_complete' | 'share';
  session_id: string;
  referrer?: string;
  user_agent?: string;
}

export function trackEvent(event: AnalyticsEvent): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO analytics_events (post_id, event_type, session_id, referrer, user_agent)
    VALUES (@post_id, @event_type, @session_id, @referrer, @user_agent)
  `).run(event);

  // Update daily rollup if it's a view
  if (event.event_type === 'view') {
    const today = new Date().toISOString().slice(0, 10);

    // Check if session already viewed this post today
    const existing = db.prepare(
      `SELECT COUNT(*) as cnt FROM analytics_events
       WHERE post_id = ? AND session_id = ? AND event_type = 'view'
       AND date(created_at) = ?`
    ).get(event.post_id, event.session_id, today) as any;

    const isNewVisitor = existing.cnt <= 1;

    db.prepare(`
      INSERT INTO analytics_daily (post_id, date, views, unique_visitors)
      VALUES (@post_id, @date, 1, @uv)
      ON CONFLICT(post_id, date) DO UPDATE SET
        views = views + 1,
        unique_visitors = unique_visitors + excluded.unique_visitors
    `).run({
      post_id: event.post_id,
      date: today,
      uv: isNewVisitor ? 1 : 0,
    });
  }

  // Track read completion
  if (event.event_type === 'read_complete') {
    const today = new Date().toISOString().slice(0, 10);
    db.prepare(`
      INSERT INTO analytics_daily (post_id, date, reads_complete)
      VALUES (@post_id, @date, 1)
      ON CONFLICT(post_id, date) DO UPDATE SET
        reads_complete = reads_complete + 1
    `).run({ post_id: event.post_id, date: today });
  }
}

export function getPostAnalytics(postId: number) {
  const db = getDb();
  return {
    total: db.prepare(
      `SELECT SUM(views) as total_views, SUM(unique_visitors) as total_uv, SUM(reads_complete) as total_reads
       FROM analytics_daily WHERE post_id = ?`
    ).get(postId) as any,
    daily: db.prepare(
      `SELECT date, views, unique_visitors, reads_complete, avg_scroll_depth
       FROM analytics_daily WHERE post_id = ? ORDER BY date DESC LIMIT 30`
    ).all(postId) as any[],
    referrers: db.prepare(
      `SELECT referrer, COUNT(*) as count FROM analytics_events
       WHERE post_id = ? AND referrer IS NOT NULL AND referrer != ''
       GROUP BY referrer ORDER BY count DESC LIMIT 10`
    ).all(postId) as any[],
  };
}

export function getSiteAnalytics(days: number = 30) {
  const db = getDb();
  return {
    overview: db.prepare(`
      SELECT
        SUM(views) as total_views,
        SUM(unique_visitors) as total_uv,
        SUM(reads_complete) as total_reads,
        COUNT(DISTINCT post_id) as posts_with_views
      FROM analytics_daily
      WHERE date >= date('now', '-' || ? || ' days')
    `).get(days) as any,
    topPosts: db.prepare(`
      SELECT p.id, p.title, p.slug, SUM(ad.views) as total_views
      FROM analytics_daily ad
      JOIN posts p ON p.id = ad.post_id
      WHERE ad.date >= date('now', '-' || ? || ' days')
      GROUP BY p.id
      ORDER BY total_views DESC
      LIMIT 10
    `).all(days) as any[],
    daily: db.prepare(`
      SELECT date, SUM(views) as views, SUM(unique_visitors) as unique_visitors
      FROM analytics_daily
      WHERE date >= date('now', '-' || ? || ' days')
      GROUP BY date
      ORDER BY date ASC
    `).all(days) as any[],
  };
}
