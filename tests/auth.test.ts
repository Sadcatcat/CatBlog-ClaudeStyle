/**
 * Authentication tests
 */

import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';

const TEST_DB_PATH = path.join(__dirname, '..', 'data', 'auth-test.db');
let db: Database.Database;

function setupDb() {
  const dir = path.dirname(TEST_DB_PATH);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);

  db = new Database(TEST_DB_PATH);
  db.exec(`
    CREATE TABLE users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
}

beforeAll(() => setupDb());
afterAll(() => {
  if (db) db.close();
  if (fs.existsSync(TEST_DB_PATH)) fs.unlinkSync(TEST_DB_PATH);
});

describe('Password Hashing', () => {
  it('should hash a password', () => {
    const hash = bcrypt.hashSync('test-password', 10);
    expect(hash).toBeTruthy();
    expect(hash.length).toBeGreaterThan(20);
    expect(hash).toContain('$2');
  });

  it('should verify correct password', () => {
    const hash = bcrypt.hashSync('correct-horse', 10);
    const result = bcrypt.compareSync('correct-horse', hash);
    expect(result).toBe(true);
  });

  it('should reject incorrect password', () => {
    const hash = bcrypt.hashSync('correct-horse', 10);
    const result = bcrypt.compareSync('wrong-password', hash);
    expect(result).toBe(false);
  });

  it('should produce different hashes for same password', () => {
    const hash1 = bcrypt.hashSync('password', 10);
    const hash2 = bcrypt.hashSync('password', 10);
    expect(hash1).not.toBe(hash2);
    expect(bcrypt.compareSync('password', hash1)).toBe(true);
    expect(bcrypt.compareSync('password', hash2)).toBe(true);
  });
});

describe('User Authentication', () => {
  it('should create a user with hashed password', () => {
    const hash = bcrypt.hashSync('admin-secret', 10);
    db.prepare('INSERT INTO users (username, password_hash, role) VALUES (?, ?, ?)')
      .run('admin', hash, 'admin');

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get('admin') as any;
    expect(user).toBeTruthy();
    expect(user.username).toBe('admin');
    expect(user.role).toBe('admin');
    expect(bcrypt.compareSync('admin-secret', user.password_hash)).toBe(true);
  });

  it('should reject login with wrong password', () => {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get('admin') as any;
    expect(bcrypt.compareSync('wrong-secret', user.password_hash)).toBe(false);
  });

  it('should reject login for non-existent user', () => {
    const user = db.prepare('SELECT * FROM users WHERE username = ?').get('ghost');
    expect(user).toBeUndefined();
  });

  it('should enforce unique usernames', () => {
    const hash = bcrypt.hashSync('another', 10);
    expect(() => {
      db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)')
        .run('admin', hash);
    }).toThrow();
  });
});
