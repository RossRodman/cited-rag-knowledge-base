import type { OrganizationIndustry, UserRole } from '@/api/types';

export interface DemoAccount {
  email: string;
  name: string;
  role: UserRole;
}

export interface DemoWorkspace {
  name: string;
  industry: OrganizationIndustry;
  description: string;
  accounts: DemoAccount[];
}

export const DEMO_WORKSPACES: DemoWorkspace[] = [
  {
    name: 'Northwind Health',
    industry: 'healthcare',
    description: 'Clinical protocols, formularies and care guidelines',
    accounts: [
      { email: 'dr.patel@northwind.health', name: 'Dr. Anika Patel', role: 'admin' },
      { email: 'nurse.kim@northwind.health', name: 'Jordan Kim', role: 'member' },
    ],
  },
  {
    name: 'Harbor & Vale LLP',
    industry: 'legal',
    description: 'Contracts, case memos and compliance policies',
    accounts: [
      { email: 'm.okafor@harborvale.law', name: 'Maya Okafor', role: 'admin' },
      { email: 'l.brennan@harborvale.law', name: 'Liam Brennan', role: 'member' },
    ],
  },
];
