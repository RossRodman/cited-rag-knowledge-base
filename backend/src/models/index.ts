import { sequelize } from '../config/database';
import { Document } from './Document';
import { DocumentChunk } from './DocumentChunk';
import { DocumentFile } from './DocumentFile';
import { Organization } from './Organization';
import { User } from './User';

Organization.initModel(sequelize);
User.initModel(sequelize);
Document.initModel(sequelize);
DocumentFile.initModel(sequelize);
DocumentChunk.initModel(sequelize);

Organization.hasMany(User, { as: 'users', foreignKey: 'organizationId' });
User.belongsTo(Organization, { as: 'organization', foreignKey: 'organizationId' });

Document.belongsTo(Organization, { as: 'organization', foreignKey: 'organizationId' });
Document.belongsTo(User, { as: 'uploadedBy', foreignKey: 'uploadedById' });
Document.hasOne(DocumentFile, { as: 'file', foreignKey: 'documentId' });
Document.hasMany(DocumentChunk, { as: 'chunks', foreignKey: 'documentId' });
DocumentChunk.belongsTo(Document, { as: 'document', foreignKey: 'documentId' });

export { Document, DocumentChunk, DocumentFile, Organization, sequelize, User };
export * from './Document';
export * from './DocumentChunk';
export * from './DocumentFile';
export * from './Organization';
export * from './User';
