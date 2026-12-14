import { getEmbedder } from '../ingestion/embeddings';
import { ingestionQueue } from '../ingestion/queue';
import { Document, sequelize } from '../models';

async function main() {
  const documents = await Document.findAll({ attributes: ['id'], order: [['createdAt', 'ASC']] });

  console.log(`Re-indexing ${documents.length} document(s) with ${getEmbedder().model}…`);

  await Document.update({ status: 'queued', error: null }, { where: {} });
  documents.forEach(({ id }) => ingestionQueue.enqueue(id));
  await ingestionQueue.onIdle();

  const failed = await Document.count({ where: { status: 'failed' } });

  console.log(failed ? `⚠️  ${failed} document(s) failed` : 'All documents re-indexed');
  await sequelize.close();
}

main().catch(async (err) => {
  console.error(err);
  await sequelize.close();
  process.exit(1);
});
