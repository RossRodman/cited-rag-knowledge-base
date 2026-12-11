export type UserRole = 'admin' | 'member';

export type OrganizationIndustry = 'healthcare' | 'legal' | 'other';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  industry: OrganizationIndustry;
}

export interface Session {
  user: User;
  organization: Organization;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface MembersResponse {
  members: User[];
}
