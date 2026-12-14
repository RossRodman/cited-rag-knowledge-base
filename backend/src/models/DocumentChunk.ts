import {
  type CreationOptional,
  DataTypes,
  type ForeignKey,
  type InferAttributes,
  type InferCreationAttributes,
  Model,
  type Sequelize,
} from 'sequelize';
import type { Document } from './Document';
import type { Organization } from './Organization';

/** `embedding` and `search_vector` are written and queried with raw SQL only, so they aren't model attributes. */
export class DocumentChunk extends Model<
  InferAttributes<DocumentChunk>,
  InferCreationAttributes<DocumentChunk>
> {
  declare id: CreationOptional<string>;
  declare organizationId: ForeignKey<Organization['id']>;
  declare documentId: ForeignKey<Document['id']>;
  declare chunkIndex: number;
  declare heading: string | null;
  declare content: string;
  declare pageStart: number | null;
  declare pageEnd: number | null;
  declare embeddingModel: string;
  declare createdAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize) {
    DocumentChunk.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        organizationId: { type: DataTypes.UUID, allowNull: false },
        documentId: { type: DataTypes.UUID, allowNull: false },
        chunkIndex: { type: DataTypes.INTEGER, allowNull: false },
        heading: { type: DataTypes.STRING(300), allowNull: true },
        content: { type: DataTypes.TEXT, allowNull: false },
        pageStart: { type: DataTypes.INTEGER, allowNull: true },
        pageEnd: { type: DataTypes.INTEGER, allowNull: true },
        embeddingModel: { type: DataTypes.STRING(120), allowNull: false },
        createdAt: DataTypes.DATE,
      },
      {
        sequelize,
        tableName: 'document_chunks',
        underscored: true,
        updatedAt: false,
      },
    );
  }
}
