import {
  DataTypes,
  type ForeignKey,
  type InferAttributes,
  type InferCreationAttributes,
  Model,
  type Sequelize,
} from 'sequelize';
import type { Document } from './Document';

export class DocumentFile extends Model<
  InferAttributes<DocumentFile>,
  InferCreationAttributes<DocumentFile>
> {
  declare documentId: ForeignKey<Document['id']>;
  declare data: Buffer;

  static initModel(sequelize: Sequelize) {
    DocumentFile.init(
      {
        documentId: { type: DataTypes.UUID, primaryKey: true },
        data: { type: DataTypes.BLOB, allowNull: false },
      },
      { sequelize, tableName: 'document_files', underscored: true, timestamps: false },
    );
  }
}
