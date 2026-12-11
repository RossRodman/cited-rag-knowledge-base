import {
  type CreationOptional,
  DataTypes,
  type InferAttributes,
  type InferCreationAttributes,
  Model,
  type Sequelize,
} from 'sequelize';

export const ORGANIZATION_INDUSTRIES = ['healthcare', 'legal', 'other'] as const;
export type OrganizationIndustry = (typeof ORGANIZATION_INDUSTRIES)[number];

export class Organization extends Model<
  InferAttributes<Organization>,
  InferCreationAttributes<Organization>
> {
  declare id: CreationOptional<string>;
  declare name: string;
  declare slug: string;
  declare industry: CreationOptional<OrganizationIndustry>;
  declare createdAt: CreationOptional<Date>;
  declare updatedAt: CreationOptional<Date>;

  static initModel(sequelize: Sequelize) {
    Organization.init(
      {
        id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
        name: { type: DataTypes.STRING, allowNull: false },
        slug: { type: DataTypes.STRING, allowNull: false, unique: true },
        industry: {
          type: DataTypes.ENUM(...ORGANIZATION_INDUSTRIES),
          allowNull: false,
          defaultValue: 'other',
        },
        createdAt: DataTypes.DATE,
        updatedAt: DataTypes.DATE,
      },
      { sequelize, tableName: 'organizations', underscored: true },
    );
  }
}
