import { env } from '../config/env';
import type { Seeder } from '../config/umzug';
import { DEMO_ORGANIZATIONS } from '../constants/demo';
import { Organization, User } from '../models';
import { hashPassword } from '../services/password.service';

export const up: Seeder = async () => {
  const passwordHash = await hashPassword(env.DEMO_PASSWORD);

  for (const { users, ...orgData } of DEMO_ORGANIZATIONS) {
    const [organization] = await Organization.findOrCreate({
      where: { slug: orgData.slug },
      defaults: orgData,
    });

    for (const userData of users) {
      await User.findOrCreate({
        where: { email: userData.email },
        defaults: { ...userData, organizationId: organization.id, passwordHash },
      });
    }

    console.log(`Organization ready: ${organization.name} (${users.length} users)`);
  }
};

export const down: Seeder = async () => {
  await Organization.destroy({ where: { slug: DEMO_ORGANIZATIONS.map((org) => org.slug) } });
};
