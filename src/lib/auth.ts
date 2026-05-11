/**
 * Warm Ink Blog — Authentication layer
 * JWT-based auth with bcrypt password hashing
 */

import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { getDb } from './db';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'warm-ink-dev-secret-change-in-production'
);

const TOKEN_EXPIRY = '7d';

export interface UserPayload {
  id: number;
  username: string;
  role: string;
}

export async function createToken(payload: UserPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(TOKEN_EXPIRY)
    .setIssuedAt()
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<UserPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as UserPayload;
  } catch {
    return null;
  }
}

export async function authenticateUser(
  username: string,
  password: string
): Promise<{ token: string; user: UserPayload } | null> {
  const db = getDb();
  const row = db.prepare('SELECT id, username, password_hash, role FROM users WHERE username = ?').get(username) as any;

  if (!row) return null;

  const valid = bcrypt.compareSync(password, row.password_hash);
  if (!valid) return null;

  const user: UserPayload = {
    id: row.id,
    username: row.username,
    role: row.role,
  };

  const token = await createToken(user);
  return { token, user };
}

export function getUserById(id: number) {
  const db = getDb();
  return db.prepare('SELECT id, username, display_name, role FROM users WHERE id = ?').get(id) as any;
}
