import { env } from '../config/env.js';
import { SESSION_COOKIE, verifySession } from '../utils/session.js';

export function requireAdmin(req, res, next) {
  const token = req.cookies?.[SESSION_COOKIE];
  if (!verifySession(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  req.admin = { email: env.adminEmail };
  next();
}
