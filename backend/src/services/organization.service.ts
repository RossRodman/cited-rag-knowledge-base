import { Organization, type OrganizationIndustry, User } from '../models';
import { type PublicUser, toPublicUser } from './user.service';

export interface PublicOrganization {
  id: string;
  name: string;
  slug: string;
  industry: OrganizationIndustry;
}

export function toPublicOrganization(organization: Organization): PublicOrganization {
  return {
    id: organization.id,
    name: organization.name,
    slug: organization.slug,
    industry: organization.industry,
  };
}

/** Members of the caller's organization only. */
export async function listMembers(organizationId: string): Promise<PublicUser[]> {
  const users = await User.findAll({
    where: { organizationId, isActive: true },
    order: [
      ['role', 'ASC'],
      ['name', 'ASC'],
    ],
  });

  return users.map(toPublicUser);
}

export async function getOrganization(organizationId: string) {
  const organization = await Organization.findByPk(organizationId);

  return organization ? toPublicOrganization(organization) : null;
}
