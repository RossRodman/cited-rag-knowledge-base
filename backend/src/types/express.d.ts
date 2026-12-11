import type { Organization } from '../models/Organization';
import type { User } from '../models/User';

declare global {
  namespace Express {
    interface Request {
      user?: User;
      organization?: Organization;
    }
  }
}

export {};
