import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';
import { getDb } from '@/lib/db';

export const ADMIN_SESSION_COOKIE = 'gh_admin_session';

export interface AdminSessionPayload {
  userId: string;
  email: string;
  fullName: string;
  role: string;
  exp: number;
}

function getSessionSecret(): string {
  const configured = process.env.ADMIN_SESSION_SECRET;
  if (configured && configured.length >= 24) {
    return configured;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('ADMIN_SESSION_SECRET is missing or shorter than 24 characters');
  }
  return 'dev-only-grand-hotel-ephemeral-secret-32c';
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function signAdminToken(payload: Omit<AdminSessionPayload, 'exp'>): string {
  const fullPayload: AdminSessionPayload = {
    ...payload,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifyAdminToken(token: string | undefined | null): AdminSessionPayload | null {
  if (!token) return null;
  const [encoded, sig] = token.split('.');
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as AdminSessionPayload;
    if (!parsed.userId || !parsed.email || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function getAdminFromRequest(request: NextRequest): AdminSessionPayload | null {
  const cookieToken = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  return verifyAdminToken(cookieToken);
}

export function logAudit(
  actorEmail: string,
  action: string,
  entityType: string,
  entityId: string,
  details: Record<string, unknown>
): void {
  const db = getDb();
  db.prepare(
    `INSERT INTO audit_logs (id, actor_email, action, entity_type, entity_id, details_json)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(crypto.randomUUID(), actorEmail, action, entityType, entityId, JSON.stringify(details));
}
