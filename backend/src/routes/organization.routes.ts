import { Router } from 'express';
import * as organization from '../controllers/organization.controller';
import { requireAuth } from '../middlewares/auth';

export const organizationRouter = Router();

organizationRouter.use(requireAuth);
organizationRouter.get('/members', organization.members);
