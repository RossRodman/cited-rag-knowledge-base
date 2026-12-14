import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import type { Seeder } from '../config/umzug';
import { DEMO_ORGANIZATIONS } from '../constants/demo';
import { ingestionQueue } from '../ingestion/queue';
import { Document, Organization, User } from '../models';
import { uploadDocuments } from '../services/document.service';
import { markdownToPdf } from './helpers/markdownToPdf';

const LIBRARY_DIR = path.resolve(__dirname, '../../demo-documents');

async function loadLibrary(slug: string) {
  const dir = path.join(LIBRARY_DIR, slug);
  const names = (await readdir(dir)).filter((name) => !name.startsWith('.')).sort();

  return Promise.all(
    names.map(async (name) => {
      const source = await readFile(path.join(dir, name));
      const buffer = name.endsWith('.pdf.md')
        ? await markdownToPdf(source.toString('utf8'))
        : source;

      return { originalname: name.replace(/\.pdf\.md$/, '.pdf'), buffer, size: buffer.length };
    }),
  );
}

export const up: Seeder = async () => {
  for (const { slug } of DEMO_ORGANIZATIONS) {
    const organization = await Organization.findOne({ where: { slug } });
    const admin = organization
      ? await User.findOne({ where: { organizationId: organization.id, role: 'admin' } })
      : null;

    if (!organization || !admin) {
      console.warn(`Skipping demo documents for ${slug}: organization or admin missing.`);
      continue;
    }

    const { documents, rejected } = await uploadDocuments(admin, await loadLibrary(slug));

    console.log(
      `${organization.name}: ${documents.length} document(s) queued, ${rejected.length} already present`,
    );
  }

  console.log('Indexing demo documents (the first run downloads the embedding model)…');
  await ingestionQueue.onIdle();

  const failed = await Document.count({ where: { status: 'failed' } });

  console.log(failed ? `⚠️  ${failed} document(s) failed to index` : 'Demo library ready');
};

export const down: Seeder = async () => {
  const organizations = await Organization.findAll({
    where: { slug: DEMO_ORGANIZATIONS.map((org) => org.slug) },
    attributes: ['id'],
  });

  await Document.destroy({ where: { organizationId: organizations.map((org) => org.id) } });
};
