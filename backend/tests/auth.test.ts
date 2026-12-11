import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { sequelize } from '../src/models';
import { createOrganization, createUser, resetDatabase, signIn, TEST_PASSWORD } from './helpers';

beforeEach(resetDatabase);
afterAll(() => sequelize.close());

describe('auth', () => {
  it('signs in with valid credentials and returns the user with their organization', async () => {
    const organization = await createOrganization('Acme Clinic');
    const user = await createUser(organization, 'admin');

    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email.toUpperCase(), password: TEST_PASSWORD })
      .expect(200);

    expect(res.body.user).toMatchObject({ id: user.id, role: 'admin' });
    expect(res.body.user).not.toHaveProperty('passwordHash');
    expect(res.body.organization).toMatchObject({ id: organization.id, name: 'Acme Clinic' });
    expect(res.headers['set-cookie']?.[0]).toMatch(/cited_session=.+HttpOnly/);
  });

  it('rejects a wrong password and an unknown email with the same error', async () => {
    const user = await createUser(await createOrganization());

    const wrongPassword = await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: 'nope-nope' })
      .expect(401);
    const unknownEmail = await request(app)
      .post('/api/auth/login')
      .send({ email: 'ghost@example.com', password: TEST_PASSWORD })
      .expect(401);

    expect(wrongPassword.body).toEqual(unknownEmail.body);
  });

  it('rejects deactivated accounts', async () => {
    const user = await createUser(await createOrganization());

    await user.update({ isActive: false });

    await request(app)
      .post('/api/auth/login')
      .send({ email: user.email, password: TEST_PASSWORD })
      .expect(403);
  });

  it('requires a session for /me and clears it on logout', async () => {
    await request(app).get('/api/auth/me').expect(401);

    const agent = await signIn(await createUser(await createOrganization()));

    await agent.get('/api/auth/me').expect(200);
    await agent.post('/api/auth/logout').expect(204);
    await agent.get('/api/auth/me').expect(401);
  });

  it('drops the session as soon as the user is deactivated', async () => {
    const user = await createUser(await createOrganization());
    const agent = await signIn(user);

    await user.update({ isActive: false });

    await agent.get('/api/auth/me').expect(401);
  });
});

describe('organization scope', () => {
  it('lists only members of the caller’s own organization', async () => {
    const clinic = await createOrganization('Clinic');
    const lawFirm = await createOrganization('Law Firm');
    const clinicUser = await createUser(clinic, 'admin');
    const colleague = await createUser(clinic);
    const outsider = await createUser(lawFirm);

    const agent = await signIn(clinicUser);
    const res = await agent.get('/api/organization/members').expect(200);
    const ids = res.body.members.map((m: { id: string }) => m.id);

    expect(ids).toEqual(expect.arrayContaining([clinicUser.id, colleague.id]));
    expect(ids).not.toContain(outsider.id);
  });
});
