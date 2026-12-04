import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

const COOKIE = 'portfolio_session';

function cookieOptions(req) {
  const isHttps =
    req?.secure ||
    req?.headers?.['x-forwarded-proto'] === 'https' ||
    env.clientUrl.startsWith('https://');
  const crossSite = env.isProd && isHttps;
  return {
    httpOnly: true,
    sameSite: crossSite ? 'none' : 'lax',
    secure: crossSite,
    path: '/',
  };
}

export function issueSession(res, req) {
  const token = jwt.sign({ role: 'admin' }, env.sessionSecret, {
    expiresIn: '7d',
  });
  res.cookie(COOKIE, token, {
    ...cookieOptions(req),
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

export function clearSession(res, req) {
  res.clearCookie(COOKIE, cookieOptions(req));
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
