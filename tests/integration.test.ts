/**
 * Integration tests — Full workflow scenarios
 * Tests: post lifecycle, comment flow, analytics aggregation, settings
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';

const TEST_DB_PATH = path.join(__dirname, '..', 'data', 'integration-test.db');
let db: Database.Database;

function setupFullSchema() {
  const dir = path.dirname(TEST_DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);

  db = new Database(TEST_DB_PATH);
  db.pragma('foreign_keys = ON');
  db.pragma('journal_mode = WAL');

  // Full schema (condensed from migrate.ts)
  db.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE tags (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      content TEXT NOT NULL DEFAULT '',
      excerpt TEXT,
      cover_image TEXT,
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','published','archived')),
      is_featured INTEGER NOT NULL DEFAULT 0,
      seo_title TEXT,
      seo_description TEXT,
      published_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE post_tags (
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      tag_id INTEGER NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
      PRIMARY KEY (post_id, tag_id)
    );
    CREATE TABLE comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      parent_id INTEGER REFERENCES comments(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL,
      author_email TEXT,
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','spam')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL CHECK(event_type IN ('view','scroll_25','scroll_50','scroll_75','scroll_100','read_complete')),
      session_id TEXT NOT NULL,
      referrer TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
    CREATE TABLE analytics_daily (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      date TEXT NOT NULL,
      views INTEGER NOT NULL DEFAULT 0,
      unique_visitors INTEGER NOT NULL DEFAULT 0,
      reads_complete INTEGER NOT NULL DEFAULT 0,
      UNIQUE(post_id, date)
    );
    CREATE TABLE settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX idx_posts_slug ON posts(slug);
    CREATE INDEX idx_posts_status ON posts(status);
    CREATE INDEX idx_comments_post ON comments(post_id);
    CREATE INDEX idx_analytics_post ON analytics_events(post_id);
  `);
}

beforeAll(() => setupFullSchema());
afterAll(() => {
  if (db) db.close();
  if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
});

describe('Full Post Lifecycle', () => {
  let postId: number;
  const slug = 'integration-test-post';

  it('Step 1: Create a category', () => {
    db.prepare("INSERT INTO categories (name, slug) VALUES (?, ?)").run('Integration', 'integration');
    const cat = db.prepare("SELECT id FROM categories WHERE slug = ?").get('integration') as any;
    expect(cat).toBeTruthy();
  });

  it('Step 2: Create a tag', () => {
    db.prepare("INSERT INTO tags (name, slug) VALUES (?, ?)").run('Testing', 'testing');
    const tag = db.prepare("SELECT id FROM tags WHERE slug = ?").get('testing') as any;
    expect(tag).toBeTruthy();
  });

  it('Step 3: Create a post as draft', () => {
    const cat = db.prepare("SELECT id FROM categories WHERE slug = ?").get('integration') as any;

    const result = db.prepare(`
      INSERT INTO posts (title, slug, content, excerpt, category_id, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run('Integration Test', slug, '# Hello', 'An integration test post', cat.id, 'draft');

    postId = result.lastInsertRowid as number;
    expect(postId).toBeGreaterThan(0);
  });

  it('Step 4: Read back draft post', () => {
    const post = db.prepare('SELECT * FROM posts WHERE slug = ?').get(slug) as any;
    expect(post.status).toBe('draft');
    expect(post.title).toBe('Integration Test');
  });

  it('Step 5: Assign tag to post', () => {
    const tag = db.prepare("SELECT id FROM tags WHERE slug = ?").get('testing') as any;
    db.prepare("INSERT INTO post_tags (post_id, tag_id) VALUES (?, ?)").run(postId, tag.id);

    const tags = db.prepare(`
      SELECT t.* FROM tags t JOIN post_tags pt ON pt.tag_id = t.id WHERE pt.post_id = ?
    `).all(postId) as any[];
    expect(tags.length).toBe(1);
    expect(tags[0].name).toBe('Testing');
  });

  it('Step 6: Publish the post', () => {
    const now = new Date().toISOString();
    db.prepare("UPDATE posts SET status = ?, published_at = ?, updated_at = datetime('now') WHERE id = ?")
      .run('published', now, postId);

    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(postId) as any;
    expect(post.status).toBe('published');
    expect(post.published_at).toBeTruthy();
  });

  it('Step 7: Query counts published posts only', () => {
    const count = (db.prepare("SELECT COUNT(*) as cnt FROM posts WHERE status = 'published'").get() as any).cnt;
    expect(count).toBe(1);
  });

  it('Step 8: Delete post and verify cascading cleanup', () => {
    db.prepare('DELETE FROM posts WHERE id = ?').run(postId);

    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(postId);
    expect(post).toBeUndefined();

    const pt = db.prepare('SELECT * FROM post_tags WHERE post_id = ?').all(postId);
    expect(pt.length).toBe(0);
  });
});

describe('Comment Moderation Flow', () => {
  let postId: number;
  let commentId: number;

  beforeAll(() => {
    db.prepare("INSERT INTO posts (title, slug, content, status) VALUES (?, ?, ?, ?)")
      .run('Comment Test', 'comment-test', '# Test', 'published');
    postId = (db.prepare("SELECT id FROM posts WHERE slug = ?").get('comment-test') as any).id;
  });

  it('Step 1: Submit comment (starts as pending)', () => {
    const result = db.prepare(`
      INSERT INTO comments (post_id, author_name, content, status)
      VALUES (?, ?, ?, 'pending')
    `).run(postId, 'Reader', 'Nice article!');

    commentId = result.lastInsertRowid as number;
    expect(commentId).toBeGreaterThan(0);

    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(commentId) as any;
    expect(comment.status).toBe('pending');
  });

  it('Step 2: Approve comment', () => {
    db.prepare("UPDATE comments SET status = 'approved' WHERE id = ?").run(commentId);

    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(commentId) as any;
    expect(comment.status).toBe('approved');
  });

  it('Step 3: Only approved comments visible to public', () => {
    // Submit another pending comment
    db.prepare("INSERT INTO comments (post_id, author_name, content, status) VALUES (?, ?, ?, 'pending')")
      .run(postId, 'Spammer', 'Buy my product!');

    const approved = db.prepare("SELECT * FROM comments WHERE post_id = ? AND status = 'approved'").all(postId) as any[];
    expect(approved.length).toBe(1);
    expect(approved[0].content).toBe('Nice article!');
  });

  it('Step 4: Mark as spam', () => {
    const spam = db.prepare("SELECT id FROM comments WHERE content = ?").get('Buy my product!') as any;

    db.prepare("UPDATE comments SET status = 'spam' WHERE id = ?").run(spam.id);

    const updated = db.prepare('SELECT * FROM comments WHERE id = ?').get(spam.id) as any;
    expect(updated.status).toBe('spam');
  });

  it('Step 5: Delete comment', () => {
    db.prepare('DELETE FROM comments WHERE id = ?').run(commentId);
    const comment = db.prepare('SELECT * FROM comments WHERE id = ?').get(commentId);
    expect(comment).toBeUndefined();
  });
});

describe('Analytics Aggregation Flow', () => {
  let postId: number;
  const today = new Date().toISOString().slice(0, 10);

  beforeAll(() => {
    db.prepare("INSERT INTO posts (title, slug, content, status) VALUES (?, ?, ?, ?)")
      .run('Analytics Test', 'analytics-test', '# Test', 'published');
    postId = (db.prepare("SELECT id FROM posts WHERE slug = ?").get('analytics-test') as any).id;
  });

  it('Step 1: Record multiple page views from different sessions', () => {
    for (const session of ['s1', 's2', 's3', 's1']) { // s1 visits twice
      db.prepare(`
        INSERT INTO analytics_events (post_id, event_type, session_id)
        VALUES (?, 'view', ?)
      `).run(postId, session);
    }

    const views = (db.prepare(
      "SELECT COUNT(*) as cnt FROM analytics_events WHERE post_id = ? AND event_type = 'view'"
    ).get(postId) as any).cnt;
    expect(views).toBe(4);
  });

  it('Step 2: Rollup daily stats', () => {
    // Count unique sessions
    const unique = (db.prepare(
      "SELECT COUNT(DISTINCT session_id) as cnt FROM analytics_events WHERE post_id = ? AND event_type = 'view'"
    ).get(postId) as any).cnt;
    expect(unique).toBe(3); // s1, s2, s3

    // Insert daily rollup
    db.prepare(`
      INSERT INTO analytics_daily (post_id, date, views, unique_visitors)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(post_id, date) DO UPDATE SET
        views = views + excluded.views,
        unique_visitors = unique_visitors + excluded.unique_visitors
    `).run(postId, today, 4, 3);

    const daily = db.prepare(
      'SELECT * FROM analytics_daily WHERE post_id = ? AND date = ?'
    ).get(postId, today) as any;

    expect(daily.views).toBe(4);
    expect(daily.unique_visitors).toBe(3);
  });

  it('Step 3: Aggregate site-wide stats', () => {
    const siteStats = db.prepare(`
      SELECT
        SUM(views) as total_views,
        SUM(unique_visitors) as total_uv,
        COUNT(DISTINCT post_id) as active_posts
      FROM analytics_daily
    `).get() as any;

    expect(siteStats.total_views).toBe(4);
    expect(siteStats.total_uv).toBe(3);
    expect(siteStats.active_posts).toBe(1);
  });
});

describe('Settings Flow', () => {
  it('Step 1: Insert default settings', () => {
    const defaults = [
      ['blog_title', 'Test Blog'],
      ['blog_description', 'A test blog'],
      ['enable_comments', 'true'],
    ];

    const stmt = db.prepare("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)");
    for (const [key, value] of defaults) {
      stmt.run(key, value);
    }

    const count = (db.prepare('SELECT COUNT(*) as cnt FROM settings').get() as any).cnt;
    expect(count).toBe(3);
  });

  it('Step 2: Read a setting', () => {
    const title = (db.prepare("SELECT value FROM settings WHERE key = ?").get('blog_title') as any).value;
    expect(title).toBe('Test Blog');
  });

  it('Step 3: Update a setting', () => {
    db.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))")
      .run('blog_title', 'Updated Blog');

    const title = (db.prepare("SELECT value FROM settings WHERE key = ?").get('blog_title') as any).value;
    expect(title).toBe('Updated Blog');
  });

  it('Step 4: Bulk read settings', () => {
    const settings = db.prepare('SELECT key, value FROM settings').all() as any[];
    const map: Record<string, string> = {};
    for (const s of settings) map[s.key] = s.value;

    expect(map.blog_title).toBe('Updated Blog');
    expect(map.enable_comments).toBe('true');
  });
});

describe('Auth + User Flow', () => {
  it('Step 1: Create admin user', () => {
    const hash = bcrypt.hashSync('secure-password', 10);
    db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
      .run('author', hash, 'admin');

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get('author') as any;
    expect(user).toBeTruthy();
  });

  it('Step 2: Verify password', () => {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get('author') as any;
    expect(bcrypt.compareSync('secure-password', user.password_hash)).toBe(true);
  });

  it('Step 3: Reject wrong password', () => {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get('author') as any;
    expect(bcrypt.compareSync('wrong', user.password_hash)).toBe(false);
  });

  it('Step 4: Enforce unique username', () => {
    const hash = bcrypt.hashSync('another', 10);
    expect(() => {
      db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run('author', hash);
    }).toThrow();
  });
});
