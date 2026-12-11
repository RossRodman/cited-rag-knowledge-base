import type { Request, Response } from 'express';
import * as organizationService from '../services/organization.service';
import { getRequestContext } from '../utils/requestContext';

export async function members(req: Request, res: Response) {
  const { organization } = getRequestContext(req);

  res.json({ members: await organizationService.listMembers(organization.id) });
}
