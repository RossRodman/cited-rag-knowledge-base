import { DataTypes, Sequelize } from 'sequelize';
import type { Migration } from '../config/umzug';

export const up: Migration = async ({ context: qi }) => {
  await qi.createTable('organizations', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: Sequelize.literal('gen_random_uuid()'),
    },
    name: { type: DataTypes.STRING, allowNull: false },
    slug: { type: DataTypes.STRING, allowNull: false, unique: true },
    industry: {
      type: DataTypes.ENUM('healthcare', 'legal', 'other'),
      allowNull: false,
      defaultValue: 'other',
    },
    created_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
    updated_at: { type: DataTypes.DATE, allowNull: false, defaultValue: Sequelize.fn('now') },
  });
};

export const down: Migration = async ({ context: qi }) => {
  await qi.dropTable('organizations');
  await qi.sequelize.query('DROP TYPE IF EXISTS "enum_organizations_industry";');
};
