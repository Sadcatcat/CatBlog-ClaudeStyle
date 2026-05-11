/**
 * Database layer tests
 * Tests: connection, schema, CRUD operations
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

// Use in-memory database for tests
const TEST_DB_PATH = path.join(__dirname, '..', 'data', 'test.db');

let db: Database.Database;

function setupTestDb() {
  const dir = path.dirname(TEST_DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  // Remove old test db
  if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);

  db = new Database(TEST_DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Create minimal schema for tests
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
      category_id INTEGER REFERENCES categories(id) ON DELETE SET NULL,
      status TEXT NOT NULL DEFAULT 'draft',
      is_featured INTEGER NOT NULL DEFAULT 0,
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
      author_name TEXT NOT NULL,
      content TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE analytics_events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
      event_type TEXT NOT NULL,
      session_id TEXT NOT NULL,
      referrer TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

function cleanupTestDb() {
  if (db) db.close();
  if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
}

beforeAll(() => setupTestDb());
afterAll(() => cleanupTestDb());

describe('Database Schema', () => {
  it('should create all tables', () => {
    const tables = db.prepare(
      "SELECT name FROM sqlite_master WHERE type='table' ORDER BY name"
    ).all() as any[];
    const names = tables.map((t: any) => t.name);
    expect(names).toContain('users');
    expect(names).toContain('posts');
    expect(names).toContain('categories');
    expect(names).toContain('tags');
    expect(names).toContain('post_tags');
    expect(names).toContain('comments');
    expect(names).toContain('analytics_events');
    expect(names).toContain('settings');
  });
});

describe('Posts CRUD', () => {
  let postId: number;

  it('should insert a post', () => {
    const result = db.prepare(`
      INSERT INTO posts (title, slug, content, status)
      VALUES (?, ?, ?, ?)
    `).run('Test Post', 'test-post', '# Hello World', 'published');

    expect(result.lastInsertRowid).toBeGreaterThan(0);
    postId = result.lastInsertRowid as number;
  });

  it('should read a post by slug', () => {
    const post = db.prepare('SELECT * FROM posts WHERE slug = ?').get('test-post') as any;
    expect(post).toBeTruthy();
    expect(post.title).toBe('Test Post');
    expect(post.status).toBe('published');
  });

  it('should update a post', () => {
    db.prepare("UPDATE posts SET title = ?, updated_at = datetime('now') WHERE id = ?")
      .run('Updated Title', postId);

    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(postId) as any;
    expect(post.title).toBe('Updated Title');
  });

  it('should list published posts', () => {
    // Add a draft post
    db.prepare("INSERT INTO posts (title, slug, content, status) VALUES (?, ?, ?, ?)")
      .run('Draft Post', 'draft-post', '# Draft', 'draft');

    const published = db.prepare("SELECT * FROM posts WHERE status = 'published'").all() as any[];
    expect(published.length).toBe(1);
  });

  it('should delete a post and cascade post_tags', () => {
    // Create tag and link
    db.prepare("INSERT INTO tags (name, slug) VALUES (?, ?)").run('TestTag', 'testtag');
    const tag = db.prepare("SELECT id FROM tags WHERE slug = 'testtag'").get() as any;
    db.prepare("INSERT INTO post_tags (post_id, tag_id) VALUES (?, ?)").run(postId, tag.id);

    // Delete
    db.prepare('DELETE FROM posts WHERE id = ?').run(postId);

    const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(postId);
    expect(post).toBeUndefined();

    const pt = db.prepare('SELECT * FROM post_tags WHERE post_id = ?').get(postId);
    expect(pt).toBeUndefined();
  });
});

describe('Categories & Tags', () => {
  it('should create and list categories', () => {
    db.prepare("INSERT INTO categories (name, slug) VALUES (?, ?)").run('Tech', 'tech');
    db.prepare("INSERT INTO categories (name, slug) VALUES (?, ?)").run('Life', 'life');

    const cats = db.prepare('SELECT * FROM categories ORDER BY name').all() as any[];
    expect(cats.length).toBeGreaterThanOrEqual(2);
    expect(cats[0].name).toBe('Life');
  });

  it('should create and list tags', () => {
    db.prepare("INSERT INTO tags (name, slug) VALUES (?, ?)").run('JavaScript', 'javascript');
    db.prepare("INSERT INTO tags (name, slug) VALUES (?, ?)").run('CSS', 'css');

    const tags = db.prepare('SELECT * FROM tags ORDER BY name').all() as any[];
    expect(tags.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Settings', () => {
  it('should insert or update settings', () => {
    db.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))")
      .run('blog_title', 'My Blog');

    const setting = db.prepare("SELECT value FROM settings WHERE key = ?").get('blog_title') as any;
    expect(setting.value).toBe('My Blog');
  });

  it('should update existing setting', () => {
    db.prepare("INSERT OR REPLACE INTO settings (key, value, updated_at) VALUES (?, ?, datetime('now'))")
      .run('blog_title', 'Updated Blog');

    const setting = db.prepare("SELECT value FROM settings WHERE key = ?").get('blog_title') as any;
    expect(setting.value).toBe('Updated Blog');
  });
});
