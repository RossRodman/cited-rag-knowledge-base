import type { Request } from 'express';
import type { Organization, User } from '../models';

export function getRequestContext(req: Request): { user: User; organization: Organization } {
  if (!req.user || !req.organization) {
    throw new Error('getRequestContext() used on a route without requireAuth');
  }

  return { user: req.user, organization: req.organization };
}
