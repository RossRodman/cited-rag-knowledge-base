import type { Migration } from '../config/umzug';

/** pgvector stores chunk embeddings next to the rows they belong to. */
export const up: Migration = async ({ context: qi }) => {
  await qi.sequelize.query('CREATE EXTENSION IF NOT EXISTS vector;');
};

export const down: Migration = async ({ context: qi }) => {
  await qi.sequelize.query('DROP EXTENSION IF EXISTS vector;');
};
