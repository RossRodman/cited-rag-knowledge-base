import type { User, UserRole } from '../models';

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  lastLoginAt: Date | null;
  createdAt: Date;
}

export function toPublicUser(user: User): PublicUser {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}
