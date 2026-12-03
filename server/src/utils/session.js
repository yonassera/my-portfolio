import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const COOKIE = 'portfolio_session';

export function issueSession(res, req) {
  const token = jwt.sign({ role: 'admin' }, env.sessionSecret, {
    expiresIn: '7d',
  });
  const isHttps =
    req?.secure ||
    req?.headers?.['x-forwarded-proto'] === 'https' ||
    env.clientUrl.startsWith('https://');
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd && isHttps,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSession(res) {
  res.clearCookie(COOKIE, { path: '/' });
}

export function verifySession(token) {
  try {
    const payload = jwt.verify(token, env.sessionSecret);
    return payload.role === 'admin' ? payload : null;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = COOKIE;
