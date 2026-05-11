/**
 * Shared API utilities — auth guard, error handling
 */

import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, UserPayload } from './auth';

export async function getAuthUser(req: NextRequest): Promise<UserPayload | null> {
  // Check cookie first
  const cookieToken = req.cookies.get('auth_token')?.value;
  if (cookieToken) {
    return verifyToken(cookieToken);
  }

  // Fallback to Authorization header
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    return verifyToken(authHeader.slice(7));
  }

  return null;
}

export function requireAuth(handler: (req: NextRequest, context: { params: any }, user: UserPayload) => Promise<NextResponse>) {
  return async (req: NextRequest, context?: { params: any }) => {
    const user = await getAuthUser(req);
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return handler(req, context || { params: {} }, user);
  };
}

export function apiError(message: string, status: number = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function apiSuccess(data: any, status: number = 200) {
  return NextResponse.json(data, { status });
}
