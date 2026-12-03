import { NextRequest, NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { createToken } from '@/lib/auth';
import { isApproverAnywhere, loadAccessContext } from '@/lib/access/context';
import { homePathFor } from '@/lib/homePath';
import { isDemoMode } from '@/lib/demoGuard';

export async function POST(request: NextRequest) {
  // The public demo has only the guest login: the demo accounts' passwords are published in the
  // README, so password login must not exist there at all.
  if (isDemoMode()) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email i hasło są wymagane' },
        { status: 400 }
      );
    }

    const result = await pool.query(
      'SELECT id, email, password, is_superuser, is_active FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { error: 'Nieprawidłowy email lub hasło' },
        { status: 401 }
      );
    }

    const user = result.rows[0];
    const validPassword = await bcrypt.compare(password, user.password);

    if (!validPassword) {
      return NextResponse.json(
        { error: 'Nieprawidłowy email lub hasło' },
        { status: 401 }
      );
    }

    // Konto dezaktywowane przez admina (soft delete) nie może się zalogować.
    if (!user.is_active) {
      return NextResponse.json(
        { error: 'Konto zostało dezaktywowane. Skontaktuj się z administratorem.' },
        { status: 403 }
      );
    }

    const ctx = await loadAccessContext(user.id);
    if (!ctx) {
      return NextResponse.json(
        { error: 'Konto zostało dezaktywowane. Skontaktuj się z administratorem.' },
        { status: 403 }
      );
    }
    const isSuperuser = ctx.isSuperuser;
    const isApprover = isApproverAnywhere(ctx);

    const token = await createToken({ email: user.email, userId: user.id, su: isSuperuser, ap: isApprover });

    const response = NextResponse.json({
      success: true,
      email: user.email,
      home: homePathFor({ isSuperuser, isApprover }),
    });
    response.cookies.set('auth-token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24, // 24 hours
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Wystąpił błąd serwera' },
      { status: 500 }
    );
  }
}
