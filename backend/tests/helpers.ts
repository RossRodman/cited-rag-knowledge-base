import { randomUUID } from 'node:crypto';
import request from 'supertest';
import { app } from '../src/app';
import { Organization, sequelize, User, type UserRole } from '../src/models';
import { hashPassword } from '../src/services/password.service';

export const TEST_PASSWORD = 'correct-horse-battery';

export async function resetDatabase() {
  await sequelize.query('TRUNCATE organizations, users RESTART IDENTITY CASCADE');
}

export async function createOrganization(name = 'Test Org') {
  return Organization.create({
    name,
    slug: `${name.toLowerCase().replace(/\W+/g, '-')}-${randomUUID().slice(0, 8)}`,
  });
}

const passwordHash = hashPassword(TEST_PASSWORD);

export async function createUser(organization: Organization, role: UserRole = 'member') {
  return User.create({
    organizationId: organization.id,
    email: `${randomUUID().slice(0, 8)}@example.com`,
    name: `User ${role}`,
    role,
    passwordHash: await passwordHash,
  });
}

export async function signIn(user: User) {
  const agent = request.agent(app);

  await agent
    .post('/api/auth/login')
    .send({ email: user.email, password: TEST_PASSWORD })
    .expect(200);

  return agent;
}
