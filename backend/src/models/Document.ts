import {
  type CreationOptional,
  DataTypes,
  type ForeignKey,
  type InferAttributes,
  type InferCreationAttributes,
  Model,
  type NonAttribute,
  type Sequelize,
} from 'sequelize';
import {
  DOCUMENT_FILE_TYPES,
  DOCUMENT_STATUSES,
  type DocumentFileType,
  type DocumentStatus,
} from '../constants/documents';
import type { Organization } from './Organization';
import type { User } from './User';

export class Document extends Model<InferAttributes<Document>, InferCreationAttributes<Document>> {
  declare id: CreationOptional<string>;
  declare organizationId: ForeignKey<Organization['id']>;
  declare uploadedById: ForeignKey<User['id']> | null;
  declare title: string;
  declare filename: string;
  declare fileType: DocumentFileType;
  declare sizeBytes: number;
  declare checksum: string;
  declare status: CreationOptional<DocumentStatus>;
  declare error: CreationOptional<string | null>;
  declare pageCount: CreationOptional<number | null>;
  declare chunkCount: CreationOptional<number>;
  declare processedAt: CreationOptional<Date | null>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  declare uploadedBy?: NonAttribute<User | null>;

  static initModel(sequelize: Sequelize) {
    Document.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        title: { type: DataTypes.STRING(300), allowNull: false },
        filename: { type: DataTypes.STRING(300), allowNull: false },
        fileType: { type: DataTypes.ENUM(...DOCUMENT_FILE_TYPES), allowNull: false },
        sizeBytes: { type: DataTypes.INTEGER, allowNull: false },
        checksum: { type: DataTypes.STRING(64), allowNull: false },
        status: {
          type: DataTypes.ENUM(...DOCUMENT_STATUSES),
          allowNull: false,
          defaultValue: 'queued',
        },
        error: { type: DataTypes.TEXT, allowNull: true },
        pageCount: { type: DataTypes.INTEGER, allowNull: true },
        chunkCount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
        processedAt: { type: DataTypes.DATE, allowNull: true },
        createdAt: DataTypes.DATE,
        updatedAt: DataTypes.DATE,
      },
      { sequelize, tableName: 'documents', underscored: true },
    );
  }
}
