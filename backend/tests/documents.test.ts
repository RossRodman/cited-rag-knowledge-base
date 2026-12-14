import { PDFDocument } from 'pdf-lib';
import request from 'supertest';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { app } from '../src/app';
import { ingestionQueue } from '../src/ingestion/queue';
import { type Organization, sequelize, type User } from '../src/models';
import { markdownToPdf } from '../src/seeders/helpers/markdownToPdf';
import { createOrganization, createUser, resetDatabase, signIn } from './helpers';

const POLICY_MD = `# Hand Hygiene Policy

## Method

Rub hands with alcohol-based rub for 20 to 30 seconds until dry.

## Audits

Each unit performs 30 observations every month.`;

type Agent = Awaited<ReturnType<typeof signIn>>;

function upload(agent: Agent, files: { name: string; content: string | Buffer }[]) {
  const req = agent.post('/api/documents');

  for (const { name, content } of files) {
    req.attach('files', Buffer.isBuffer(content) ? content : Buffer.from(content), name);
  }

  return req;
}

async function uploadAndIndex(agent: Agent, name: string, content: string | Buffer) {
  const res = await upload(agent, [{ name, content }]).expect(201);

  await ingestionQueue.onIdle();

  return res.body.documents[0].id as string;
}

let clinic: Organization;
let clinicAdmin: User;
let admin: Agent;

beforeEach(async () => {
  await resetDatabase();
  clinic = await createOrganization('Clinic');
  clinicAdmin = await createUser(clinic, 'admin');
  admin = await signIn(clinicAdmin);
});

afterAll(async () => {
  await ingestionQueue.onIdle();
  await sequelize.close();
});

describe('upload and indexing', () => {
  it('indexes a Markdown file into headed, embedded chunks', async () => {
    const res = await upload(admin, [{ name: 'hand_hygiene.md', content: POLICY_MD }]).expect(201);

    expect(res.body.documents[0]).toMatchObject({
      title: 'Hand hygiene',
      fileType: 'md',
      status: 'queued',
      uploadedBy: { id: clinicAdmin.id },
    });

    await ingestionQueue.onIdle();

    const detail = await admin.get(`/api/documents/${res.body.documents[0].id}`).expect(200);

    expect(detail.body.document).toMatchObject({
      title: 'Hand Hygiene Policy',
      status: 'ready',
      chunkCount: 2,
    });
    expect(detail.body.chunks.map((c: { heading: string }) => c.heading)).toEqual([
      'Method',
      'Audits',
    ]);

    const [rows] = await sequelize.query(
      'SELECT organization_id, vector_dims(embedding) AS dims, embedding_model FROM document_chunks',
    );

    expect(rows).toHaveLength(2);
    expect(rows).toEqual(
      Array(2).fill({ organization_id: clinic.id, dims: 384, embedding_model: 'fake:bow-384' }),
    );
  });

  it('indexes a PDF with page numbers on every chunk', async () => {
    const pdf = await markdownToPdf(
      `# Long Protocol\n\nIntro.\n\n${Array.from(
        { length: 12 },
        (_, i) => `## ${i + 1}. Section\n\n${'This rule must be followed carefully. '.repeat(25)}`,
      ).join('\n\n')}`,
    );
    const id = await uploadAndIndex(admin, 'protocol.pdf', pdf);
    const { body } = await admin.get(`/api/documents/${id}`).expect(200);

    expect(body.document.status).toBe('ready');
    expect(body.document.pageCount).toBeGreaterThan(1);
    expect(body.chunks.at(-1).pageEnd).toBe(body.document.pageCount);

    for (const chunk of body.chunks) {
      expect(chunk.pageStart).toBeGreaterThanOrEqual(1);
      expect(chunk.content).not.toMatch(/Page \d+ of \d+/);
    }
  });

  it('marks a PDF without extractable text as failed with a helpful reason', async () => {
    const blank = await PDFDocument.create();

    blank.addPage();

    const id = await uploadAndIndex(admin, 'scan.pdf', Buffer.from(await blank.save()));
    const { body } = await admin.get(`/api/documents/${id}`).expect(200);

    expect(body.document).toMatchObject({ status: 'failed', error: expect.stringMatching(/OCR/) });

    await admin.post(`/api/documents/${id}/retry`).expect(200);
  });

  it('accepts valid files from a batch and reports the rest', async () => {
    const res = await upload(admin, [
      { name: 'notes.txt', content: 'Plain text notes about discharge planning.' },
      { name: 'malware.pdf', content: 'MZ this is not a pdf' },
      { name: 'image.png', content: Buffer.from([0x89, 0x50, 0x4e, 0x47]) },
    ]).expect(201);

    expect(res.body.documents).toHaveLength(1);
    expect(res.body.rejected.map((r: { filename: string }) => r.filename)).toEqual([
      'malware.pdf',
      'image.png',
    ]);
  });

  it('rejects duplicates within an organization but not across organizations', async () => {
    await uploadAndIndex(admin, 'policy.md', POLICY_MD);

    const duplicate = await upload(admin, [{ name: 'copy.md', content: POLICY_MD }]).expect(400);

    expect(duplicate.body.code).toBe('UPLOAD_REJECTED');
    expect(duplicate.body.message).toMatch(/Already in the library/);

    const otherFirm = await signIn(await createUser(await createOrganization('Firm'), 'admin'));

    await upload(otherFirm, [{ name: 'policy.md', content: POLICY_MD }]).expect(201);
  });

  it('enforces the size limit and requires a file', async () => {
    const big = Buffer.alloc(2 * 1024 * 1024 + 1, 'a');

    expect((await upload(admin, [{ name: 'big.txt', content: big }]).expect(413)).body.code).toBe(
      'FILE_TOO_LARGE',
    );
    expect((await admin.post('/api/documents').expect(400)).body.code).toBe('NO_FILES');
  });
});

describe('library listing and files', () => {
  it('lists documents with search, status filter and library stats', async () => {
    await uploadAndIndex(admin, 'hand-hygiene.md', POLICY_MD);
    await uploadAndIndex(admin, 'sepsis.txt', 'Sepsis bundle: antibiotics within one hour.');

    const all = await admin.get('/api/documents').expect(200);

    expect(all.body.total).toBe(2);
    expect(all.body.stats).toMatchObject({ documents: 2, ready: 2, failed: 0, chunks: 3 });

    const search = await admin.get('/api/documents').query({ search: 'sepsis' }).expect(200);

    expect(search.body.documents.map((d: { filename: string }) => d.filename)).toEqual([
      'sepsis.txt',
    ]);
    expect((await admin.get('/api/documents').query({ status: 'failed' })).body.total).toBe(0);
    expect((await admin.get('/api/documents').query({ status: 'indexing' })).body.total).toBe(0);
  });

  it('serves the original file inline, sandboxed', async () => {
    const id = await uploadAndIndex(admin, 'policy.md', POLICY_MD);
    const res = await admin.get(`/api/documents/${id}/file`).expect(200);

    expect(res.text).toBe(POLICY_MD);
    expect(res.headers['content-type']).toMatch(/^text\/markdown/);
    expect(res.headers['content-disposition']).toMatch(/^inline; filename\*=UTF-8''policy\.md/);
    expect(res.headers['content-security-policy']).toMatch(/sandbox/);
  });
});

describe('tenant isolation', () => {
  it('hides every document endpoint from other organizations', async () => {
    const id = await uploadAndIndex(admin, 'policy.md', POLICY_MD);
    const outsider = await signIn(await createUser(await createOrganization('Law Firm'), 'admin'));

    const list = await outsider.get('/api/documents').expect(200);

    expect(list.body.total).toBe(0);
    expect(list.body.stats.documents).toBe(0);

    await outsider.get(`/api/documents/${id}`).expect(404);
    await outsider.get(`/api/documents/${id}/file`).expect(404);
    await outsider.post(`/api/documents/${id}/retry`).expect(404);
    await outsider.delete(`/api/documents/${id}`).expect(404);

    await admin.get(`/api/documents/${id}`).expect(200);
  });

  it('treats malformed ids as not found', async () => {
    await admin.get('/api/documents/not-a-uuid').expect(404);
  });

  it('requires a session', async () => {
    await request(app).get('/api/documents').expect(401);
  });
});

describe('permissions', () => {
  it('lets admins delete any document and members only their own', async () => {
    const member = await createUser(clinic, 'member');
    const memberAgent = await signIn(member);
    const adminsDoc = await uploadAndIndex(admin, 'admin.md', POLICY_MD);
    const membersDoc = await uploadAndIndex(memberAgent, 'member.txt', 'Member notes on triage.');

    await memberAgent.delete(`/api/documents/${adminsDoc}`).expect(403);
    await memberAgent.delete(`/api/documents/${membersDoc}`).expect(204);
    await admin.delete(`/api/documents/${adminsDoc}`).expect(204);

    const [[{ count }]] = (await sequelize.query(
      'SELECT count(*)::int AS count FROM document_chunks',
    )) as [[{ count: number }], unknown];

    expect(count).toBe(0);
  });
});
