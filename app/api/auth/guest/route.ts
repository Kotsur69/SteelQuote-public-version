import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { createToken } from '@/lib/auth';
import { isApproverAnywhere, loadAccessContext } from '@/lib/access/context';
import { homePathFor } from '@/lib/homePath';
import { GUEST_DISPLAY_NAME, GUEST_EMAIL, isDemoMode } from '@/lib/demoGuard';

export const dynamic = 'force-dynamic';

const SESSION_MAX_AGE_S = 60 * 60 * 24; // same lifetime as the normal login cookie
const BCRYPT_ROUNDS = 10;

/**
 * The guest account id, created on first use. Superuser so every panel is viewable; the
 * password is a hash of random bytes nobody knows, so /api/auth/login can never match it.
 * An existing row is left as it is (an admin may have deactivated it on purpose).
 */
async function ensureGuestUserId(): Promise<number> {
  const existing = await pool.query('SELECT id FROM users WHERE email = $1', [GUEST_EMAIL]);
  if (existing.rows.length > 0) return Number(existing.rows[0].id);

  const unusableHash = await bcrypt.hash(randomBytes(32).toString('hex'), BCRYPT_ROUNDS);
  await pool.query(
    `INSERT INTO users (email, password, full_name, is_superuser, is_active)
     VALUES ($1, $2, $3, true, true)
     ON CONFLICT (email) DO NOTHING`,
    [GUEST_EMAIL, unusableHash, GUEST_DISPLAY_NAME]
  );
  const created = await pool.query('SELECT id FROM users WHERE email = $1', [GUEST_EMAIL]);
  if (created.rows.length === 0) throw new Error('Guest account could not be created');
  return Number(created.rows[0].id);
}

// POST - read-only demo session (DEMO_MODE=true only). Issues the same cookie as the normal
// login, with a signed `guest: true` claim; middleware.ts rejects that session's writes.
export async function POST() {
  if (!isDemoMode()) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  try {
    const userId = await ensureGuestUserId();
    const ctx = await loadAccessContext(userId);
    if (!ctx) {
      return NextResponse.json({ error: 'Guest account is disabled' }, { status: 403 });
    }
    const isSuperuser = ctx.isSuperuser;
    const isApprover = isApproverAnywhere(ctx);
    const token = await createToken({ email: ctx.email, userId, su: isSuperuser, ap: isApprover, guest: true });

    const response = NextResponse.json({ success: true, email: ctx.email, home: homePathFor({ isSuperuser, isApprover }) });
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: SESSION_MAX_AGE_S,
      path: '/',
    });
    return response;
  } catch (error) {
    console.error('Guest login error:', error);
    return NextResponse.json({ error: 'Guest login failed' }, { status: 500 });
  }
}
