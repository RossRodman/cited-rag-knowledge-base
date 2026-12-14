import { DataTypes, Sequelize } from 'sequelize';
import type { Migration } from '../config/umzug';

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('documents', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: Sequelize.literal('gen_random_uuid()'),
    },
    organization_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'organizations', key: 'id' },
      onDelete: 'CASCADE',
    },
    uploaded_by_id: {
      type: DataTypes.UUID,
      allowNull: true,
      references: { model: 'users', key: 'id' },
      onDelete: 'SET NULL',
    },
    title: { type: DataTypes.STRING(300), allowNull: false },
    filename: { type: DataTypes.STRING(300), allowNull: false },
    file_type: { type: DataTypes.ENUM('pdf', 'docx', 'txt', 'md'), allowNull: false },
    size_bytes: { type: DataTypes.INTEGER, allowNull: false },
    checksum: { type: DataTypes.STRING(64), allowNull: false },
    status: {
      type: DataTypes.ENUM('queued', 'processing', 'ready', 'failed'),
      allowNull: false,
      defaultValue: 'queued',
    },
    error: { type: DataTypes.TEXT, allowNull: true },
    page_count: { type: DataTypes.INTEGER, allowNull: true },
    chunk_count: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    processed_at: { type: DataTypes.DATE, allowNull: true },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
  });

  await qi.addIndex('documents', ['organization_id', 'checksum'], { unique: true });
  await qi.addIndex('documents', ['organization_id', 'created_at']);

  await qi.createTable('document_files', {
    document_id: {
      type: DataTypes.UUID,
      primaryKey: true,
      references: { model: 'documents', key: 'id' },
      onDelete: 'CASCADE',
    },
    data: { type: DataTypes.BLOB, allowNull: false },
  });

  await qi.createTable('document_chunks', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: Sequelize.literal('gen_random_uuid()'),
    },
    // Denormalized from documents so every search can filter by tenant without a join.
    organization_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'organizations', key: 'id' },
      onDelete: 'CASCADE',
    },
    document_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'documents', key: 'id' },
      onDelete: 'CASCADE',
    },
    chunk_index: { type: DataTypes.INTEGER, allowNull: false },
    heading: { type: DataTypes.STRING(300), allowNull: true },
    content: { type: DataTypes.TEXT, allowNull: false },
    page_start: { type: DataTypes.INTEGER, allowNull: true },
    page_end: { type: DataTypes.INTEGER, allowNull: true },
    embedding_model: { type: DataTypes.STRING(120), allowNull: false },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
  });

  await qi.sequelize.query(`
    ALTER TABLE document_chunks
      ADD COLUMN embedding vector(384) NOT NULL,
      ADD COLUMN search_vector tsvector GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(heading, '')), 'A') ||
        setweight(to_tsvector('english', content), 'B')
      ) STORED;
  `);

  await qi.addIndex('document_chunks', ['document_id', 'chunk_index'], { unique: true });
  await qi.addIndex('document_chunks', ['organization_id']);
  await qi.sequelize.query(`
    CREATE INDEX document_chunks_embedding_hnsw
      ON document_chunks USING hnsw (embedding vector_cosine_ops);
    CREATE INDEX document_chunks_search_vector_gin
      ON document_chunks USING gin (search_vector);
  `);
};

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('document_chunks');
  await qi.dropTable('document_files');
  await qi.dropTable('documents');
  await qi.sequelize.query('DROP TYPE IF EXISTS "enum_documents_file_type";');
  await qi.sequelize.query('DROP TYPE IF EXISTS "enum_documents_status";');
};
