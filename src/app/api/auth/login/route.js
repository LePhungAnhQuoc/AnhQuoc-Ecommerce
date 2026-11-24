import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { ADMIN_EMAIL } from '../../../Utilities';
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  createAdminSession,
} from '../../../../lib/admin-auth';

const DEMO_USERS = [
  {
    email: 'demo@anhquoc.com',
    password: 'password123',
    name: 'Demo Customer',
  },
  {
    email: 'admin@anhquoc.com',
    password: 'admin123',
    name: 'Store Admin',
  },
];

export async function POST(request) {
  try {
    const body = await request.json();
    const email = typeof body?.email === 'string' ? body.email.trim() : '';
    const password = typeof body?.password === 'string' ? body.password : '';

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const matchedUser = DEMO_USERS.find(
      (user) => user.email.toLowerCase() === email.toLowerCase() && user.password === password
    );

    if (!matchedUser) {
      return NextResponse.json(
        { success: false, error: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const cookieStore = await cookies();
    cookieStore.delete(ADMIN_SESSION_COOKIE);

    if (matchedUser.email === ADMIN_EMAIL) {
      cookieStore.set(ADMIN_SESSION_COOKIE, createAdminSession(), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: ADMIN_SESSION_MAX_AGE,
      });
    }

    return NextResponse.json({
      success: true,
      user: {
        email: matchedUser.email,
        name: matchedUser.name,
      },
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Something went wrong while signing in.' },
      { status: 500 }
    );
  }
}
