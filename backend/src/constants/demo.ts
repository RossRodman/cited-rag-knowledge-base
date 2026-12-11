import type { OrganizationIndustry, UserRole } from '../models';

interface DemoUser {
  email: string;
  name: string;
  role: UserRole;
}

interface DemoOrganization {
  name: string;
  slug: string;
  industry: OrganizationIndustry;
  users: DemoUser[];
}

export const DEMO_ORGANIZATIONS: DemoOrganization[] = [
  {
    name: 'Northwind Health',
    slug: 'northwind-health',
    industry: 'healthcare',
    users: [
      { email: 'dr.patel@northwind.health', name: 'Dr. Anika Patel', role: 'admin' },
      { email: 'nurse.kim@northwind.health', name: 'Jordan Kim', role: 'member' },
    ],
  },
  {
    name: 'Harbor & Vale LLP',
    slug: 'harbor-vale',
    industry: 'legal',
    users: [
      { email: 'm.okafor@harborvale.law', name: 'Maya Okafor', role: 'admin' },
      { email: 'l.brennan@harborvale.law', name: 'Liam Brennan', role: 'member' },
    ],
  },
];
