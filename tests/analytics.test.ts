/**
 * Analytics tracking tests
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const TEST_DB_PATH = path.join(__dirname, '..', 'data', 'analytics-test.db');
let db: Database.Database;

function setupDb() {
  const dir = path.dirname(TEST_DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);

  db = new Database(TEST_DB_PATH);
  db.pragma('foreign_keys = ON');

  db.exec(`
    CREATE TABLE posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      status TEXT NOT NULL DEFAULT 'published',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL CHECK(event_type IN ('view','scroll_25','scroll_50','scroll_75','scroll_100','read_complete')),
      session_id TEXT NOT NULL,
      referrer TEXT,
      user_agent TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE analytics_daily (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      views INTEGER NOT NULL DEFAULT 0,
      unique_visitors INTEGER NOT NULL DEFAULT 0,
      reads_complete INTEGER NOT NULL DEFAULT 0,
      avg_scroll_depth REAL NOT NULL DEFAULT 0,
      UNIQUE(post_id, date)
    );
  `);

  // Create test post
  db.prepare("INSERT INTO posts (title, slug) VALUES (?, ?)").run('Test Post', 'test-post');
}

beforeAll(() => setupDb());
afterAll(() => {
  if (db) db.close();
  if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
});

describe('Analytics Events', () => {
  it('should record a page view event', () => {
    const post = db.prepare("SELECT id FROM posts WHERE slug = 'test-post'").get() as any;

    db.prepare(`
      INSERT INTO analytics_events (post_id, event_type, session_id)
      VALUES (?, ?, ?)
    `).run(post.id, 'view', 'session-abc');

    const events = db.prepare(
      "SELECT * FROM analytics_events WHERE session_id = ?"
    ).all('session-abc') as any[];

    expect(events.length).toBe(1);
    expect(events[0].event_type).toBe('view');
    expect(events[0].post_id).toBe(post.id);
  });

  it('should record scroll depth events', () => {
    const post = db.prepare("SELECT id FROM posts WHERE slug = 'test-post'").get() as any;

    const depths = ['scroll_25', 'scroll_50', 'scroll_75', 'scroll_100'];
    for (const depth of depths) {
      db.prepare(`
        INSERT INTO analytics_events (post_id, event_type, session_id)
        VALUES (?, ?, ?)
      `).run(post.id, depth, 'session-xyz');
    }

    const events = db.prepare(
      "SELECT * FROM analytics_events WHERE session_id = ?"
    ).all('session-xyz') as any[];

    expect(events.length).toBe(4);
  });

  it('should record read complete event', () => {
    const post = db.prepare("SELECT id FROM posts WHERE slug = 'test-post'").get() as any;

    db.prepare(`
      INSERT INTO analytics_events (post_id, event_type, session_id)
      VALUES (?, ?, ?)
    `).run(post.id, 'read_complete', 'session-complete');

    const events = db.prepare(
      "SELECT * FROM analytics_events WHERE event_type = 'read_complete'"
    ).all() as any[];

    expect(events.length).toBeGreaterThan(0);
  });

  it('should aggregate daily views', () => {
    const post = db.prepare("SELECT id FROM posts WHERE slug = 'test-post'").get() as any;
    const today = new Date().toISOString().slice(0, 10);

    db.prepare(`
      INSERT INTO analytics_daily (post_id, date, views, unique_visitors)
      VALUES (?, ?, 10, 5)
      ON CONFLICT(post_id, date) DO UPDATE SET
        views = views + 10,
        unique_visitors = unique_visitors + 5
    `).run(post.id, today);

    const daily = db.prepare(
      'SELECT * FROM analytics_daily WHERE post_id = ? AND date = ?'
    ).get(post.id, today) as any;

    expect(daily).toBeTruthy();
    expect(daily.views).toBe(10);
    expect(daily.unique_visitors).toBe(5);
  });

  it('should count events by type', () => {
    const counts = db.prepare(`
      SELECT event_type, COUNT(*) as cnt
      FROM analytics_events
      GROUP BY event_type
    `).all() as any[];

    const viewCount = counts.find((c: any) => c.event_type === 'view');
    expect(viewCount).toBeTruthy();
    expect(viewCount.cnt).toBeGreaterThan(0);
  });
});

describe('Analytics Referrer Tracking', () => {
  it('should record referrer', () => {
    const post = db.prepare("SELECT id FROM posts WHERE slug = 'test-post'").get() as any;

    db.prepare(`
      INSERT INTO analytics_events (post_id, event_type, session_id, referrer)
      VALUES (?, ?, ?, ?)
    `).run(post.id, 'view', 'session-ref', 'https://google.com');

    const event = db.prepare(
      "SELECT * FROM analytics_events WHERE referrer = ?"
    ).get('https://google.com') as any;

    expect(event).toBeTruthy();
    expect(event.referrer).toBe('https://google.com');
  });

  it('should count referrer sources', () => {
    const referrers = db.prepare(`
      SELECT referrer, COUNT(*) as count
      FROM analytics_events
      WHERE referrer IS NOT NULL
      GROUP BY referrer
    `).all() as any[];

    expect(referrers.length).toBeGreaterThan(0);
  });
});

describe('Data Integrity', () => {
  it('should reject invalid event types', () => {
    const post = db.prepare("SELECT id FROM posts WHERE slug = 'test-post'").get() as any;

    expect(() => {
      db.prepare(`
        INSERT INTO analytics_events (post_id, event_type, session_id)
        VALUES (?, ?, ?)
      `).run(post.id, 'invalid_type', 'session-bad');
    }).toThrow();
  });

  it('should cascade delete events when post is deleted', () => {
    db.prepare("INSERT INTO posts (title, slug) VALUES (?, ?)").run('Delete Me', 'delete-me');
    const post = db.prepare("SELECT id FROM posts WHERE slug = 'delete-me'").get() as any;

    db.prepare(`
      INSERT INTO analytics_events (post_id, event_type, session_id)
      VALUES (?, ?, ?)
    `).run(post.id, 'view', 'session-del');

    db.prepare('DELETE FROM posts WHERE id = ?').run(post.id);

    const events = db.prepare('SELECT * FROM analytics_events WHERE post_id = ?').all(post.id);
    expect(events.length).toBe(0);
  });
});
