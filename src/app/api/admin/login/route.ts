import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  logAudit,
  signAdminToken,
  verifyPassword,
} from '@/lib/auth';
import { getDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!email || !password) {
      return NextResponse.json({ error: 'Email and password are required.' }, { status: 400 });
    }

    const db = getDb();
    const user = db
      .prepare(
        `SELECT u.id, u.email, u.full_name, u.password_hash, u.is_active, r.name AS role_name
         FROM admin_users u
         JOIN admin_roles r ON r.id = u.role_id
         WHERE LOWER(u.email) = ?
         LIMIT 1`
      )
      .get(email) as
      | {
          id: string;
          email: string;
          full_name: string;
          password_hash: string;
          is_active: number;
          role_name: string;
        }
      | undefined;

    if (!user || !user.is_active || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ error: 'Invalid credentials.' }, { status: 401 });
    }

    const token = signAdminToken({
      userId: user.id,
      email: user.email,
      fullName: user.full_name,
      role: user.role_name,
    });

    logAudit(user.email, 'ADMIN_LOGIN', 'admin_user', user.id, {});

    const response = NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
        role: user.role_name,
      },
    });

    response.cookies.set(ADMIN_SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 12,
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Login failed' },
      { status: 500 }
    );
  }
}
