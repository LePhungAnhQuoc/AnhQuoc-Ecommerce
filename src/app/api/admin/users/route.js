import { NextResponse } from 'next/server';
import { db } from '../../../../prisma/db';
import crypto from 'node:crypto';
import * as Utilities from '../../../../app/Utilities';

export const dynamic = 'force-dynamic';
const ALLOWED_ROLES = new Set(
  Array.isArray(Utilities.USER_ROLES)
    ? Utilities.USER_ROLES
    : Utilities.USER_ROLES instanceof Set
      ? [...Utilities.USER_ROLES]
      : ['USER', 'ADMIN', 'MODERATOR']
);

const ALLOWED_STATUSES = new Set(
  Array.isArray(Utilities.USER_STATUSES)
    ? Utilities.USER_STATUSES
    : Utilities.USER_STATUSES instanceof Set
      ? [...Utilities.USER_STATUSES]
      : ['PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'DELETED']
);


const USER_FIELDS = [
  'id',
  'email',
  'name',
  'phone',
  'role',
  'status',
  'emailVerified',
  'avatarUrl',
  'lastLoginAt',
  'createdAt',
];

function serializeUser(user) {
  return {
    ...user,
    emailVerified: user.emailVerified ? user.emailVerified.toISOString() : null,
    lastLoginAt: user.lastLoginAt ? user.lastLoginAt.toISOString() : null,
    createdAt: user.createdAt ? user.createdAt.toISOString() : null,
  };
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

export async function GET() {
  try {
    const rows = await db.orm.public.User
      .where({ deletedAt: null })
      .select(...USER_FIELDS)
      .orderBy((u) => u.createdAt.desc())
      .all();

    const users = rows.map((user) => (serializeUser(user)));

    return NextResponse.json({ success: true, users });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to load users' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const email = String(body?.email || '').trim().toLowerCase();
    const name = String(body?.name || '').trim() || null;
    const phone = String(body?.phone || '').trim() || null;
    const avatarUrl = String(body?.avatarUrl || '').trim() || null;
    const password = String(body?.password || '');
    const role = body?.role || 'USER';
    const status = body?.status || 'PENDING_VERIFICATION';
    const markEmailVerified = Boolean(body?.emailVerified);

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_ROLES.has(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role selected.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid account status selected.' },
        { status: 400 }
      );
    }

    const existing = await db.orm.public.User
      .where({ email })
      .select('id')
      .first();

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'A user with this email already exists.' },
        { status: 409 }
      );
    }

    const now = new Date();
    const data = {
      email,
      name,
      phone,
      avatarUrl,
      passwordHash: password ? hashPassword(password) : null,
      role,
      status,
      emailVerified: markEmailVerified ? now : null,
      createdAt: now,
      updatedAt: now,
      deletedAt: status === 'DELETED' ? now : null,
    };

    const created = await db.orm.public.User.create(data);

    return NextResponse.json(
      { success: true, user: serializeUser(created) },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to create user.' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    let rawId = searchParams.get('id');

    if (!rawId) {
      const body = await request.json().catch(() => null);
      rawId = body?.id;
    }

    const id = Number(rawId);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, error: 'Valid user ID is required.' },
        { status: 400 }
      );
    }

    const existing = await db.orm.public.User
      .where({ id, deletedAt: null })
      .select('id', 'email')
      .first();

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'User not found or already deleted.' },
        { status: 404 }
      );
    }

    const now = new Date();
    await db.orm.public.User
      .where({ id, deletedAt: null })
      .update({
        status: 'DELETED',
        deletedAt: now,
        updatedAt: now,
      });

    return NextResponse.json({
      success: true,
      id: existing.id,
      email: existing.email,
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to soft-delete user.' },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
  try {
    const body = await request.json();
    const id = Number(body?.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json(
        { success: false, error: 'Valid user ID is required.' },
        { status: 400 }
      );
    }

    const existing = await db.orm.public.User
      .where({ id })
      .select('id', 'email', 'emailVerified', 'deletedAt')
      .first();

    if (!existing) {
      return NextResponse.json(
        { success: false, error: 'User not found.' },
        { status: 404 }
      );
    }

    const email = String(body?.email || '').trim().toLowerCase();
    const name = String(body?.name || '').trim() || null;
    const phone = String(body?.phone || '').trim() || null;
    const avatarUrl = String(body?.avatarUrl || '').trim() || null;
    const password = String(body?.password || '');
    const role = body?.role || 'USER';
    const status = body?.status || 'PENDING_VERIFICATION';
    const markEmailVerified = Boolean(body?.emailVerified);

    if (!name || !password) {
      return NextResponse.json(
        { success: false, error: 'A name, password information is required.' },
        { status: 400 }
      );
    }

    if (!email || !email.includes('@')) {
      return NextResponse.json(
        { success: false, error: 'A valid email address is required.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_ROLES.has(role)) {
      return NextResponse.json(
        { success: false, error: 'Invalid role selected.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_STATUSES.has(status)) {
      return NextResponse.json(
        { success: false, error: 'Invalid account status selected.' },
        { status: 400 }
      );
    }

    if (email !== existing.email) {
      const duplicate = await db.orm.public.User
        .where({ email })
        .select('id')
        .first();

      if (duplicate && duplicate.id !== id) {
        return NextResponse.json(
          { success: false, error: 'Another user already uses this email.' },
          { status: 409 }
        );
      }
    }

    const now = new Date();
    const patch = {
      email,
      name,
      phone,
      avatarUrl,
      role,
      status,
      emailVerified: markEmailVerified
        ? existing.emailVerified || now
        : null,
      updatedAt: now,
      deletedAt:
        status === 'DELETED'
          ? existing.deletedAt || now
          : null,
    };

    if (password) {
      patch.passwordHash = hashPassword(password);
    }

    await db.orm.public.User
      .where({ id })
      .update(patch);

    const updated = await db.orm.public.User
      .where({ id })
      .select(...USER_FIELDS)
      .first();

    return NextResponse.json({
      success: true,
      user: serializeUser(updated),
    });
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Failed to update user.' },
      { status: 500 }
    );
  }
}