import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { CREATE_HMAC_ALGORITHM } from '../app/Utilities.js';

export const ADMIN_SESSION_COOKIE = 'anhquoc-admin-session';
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8;

function getSigningSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET || process.env.DATABASE_URL;
  if (!secret) {
    throw new Error('ADMIN_SESSION_SECRET or DATABASE_URL must be configured.');
  }

  return secret;
}

function signExpiration(expiresAt) {
  return createHmac(CREATE_HMAC_ALGORITHM, getSigningSecret())
    .update(String(expiresAt))
    .digest('hex');
}

export function createAdminSession() {
  const expiresAt = Date.now() + ADMIN_SESSION_MAX_AGE * 1000;
  return `${expiresAt}.${signExpiration(expiresAt)}`;
}

function isValidAdminSession(token) {
  if (typeof token !== 'string') return false;

  const separator = token.indexOf('.');
  if (separator === -1) return false;

  const expiresAt = Number(token.slice(0, separator));
  const signature = token.slice(separator + 1);
  if (!Number.isSafeInteger(expiresAt) || expiresAt <= Date.now() || !/^[\da-f]{64}$/i.test(signature)) {
    return false;
  }

  const expected = Buffer.from(signExpiration(expiresAt), 'hex');
  const provided = Buffer.from(signature, 'hex');
  return timingSafeEqual(expected, provided);
}

export async function hasAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  return isValidAdminSession(token);
}
