import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import type { User } from '../models';

export interface SessionPayload {
  sub: string;
  org: string;
}

export const SESSION_TTL_MS = env.SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;

export function signSessionToken(user: User): string {
  const payload: SessionPayload = { sub: user.id, org: user.organizationId };

  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: Math.floor(SESSION_TTL_MS / 1000) });
}

export function verifySessionToken(token: string): SessionPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);

    if (
      typeof decoded === 'object' &&
      typeof decoded.sub === 'string' &&
      typeof decoded.org === 'string'
    ) {
      return decoded as SessionPayload;
    }

    return null;
  } catch {
    return null;
  }
}
