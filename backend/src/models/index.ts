import { sequelize } from '../config/database';
import { Organization } from './Organization';
import { User } from './User';

Organization.initModel(sequelize);
User.initModel(sequelize);

Organization.hasMany(User, { as: 'users', foreignKey: 'organizationId' });
User.belongsTo(Organization, { as: 'organization', foreignKey: 'organizationId' });

export { Organization, sequelize, User };
export * from './Organization';
export * from './User';
