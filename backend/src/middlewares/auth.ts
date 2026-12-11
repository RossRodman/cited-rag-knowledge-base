import type { NextFunction, Request, Response } from 'express';
import { Organization, User, type UserRole } from '../models';
import { verifySessionToken } from '../services/token.service';
import { HttpError } from '../utils/HttpError';

export const SESSION_COOKIE = 'cited_session';

export async function requireAuth(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[SESSION_COOKIE] as string | undefined;
  const session = token ? verifySessionToken(token) : null;

  if (!session) {
    throw new HttpError(401, 'Not authenticated', 'UNAUTHENTICATED');
  }

  const user = await User.findByPk(session.sub, {
    include: [{ model: Organization, as: 'organization' }],
  });

  if (!user || !user.isActive || !user.organization || user.organizationId !== session.org) {
    throw new HttpError(401, 'Not authenticated', 'UNAUTHENTICATED');
  }

  req.user = user;
  req.organization = user.organization;
  next();
}

export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      throw new HttpError(403, 'You do not have permission to do this', 'FORBIDDEN');
    }

    next();
  };
}
