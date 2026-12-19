import {
  BelongsTo,
  Column,
  DataType,
  DefaultScope,
  ForeignKey,
  HasMany,
  HasOne,
  Model,
  Scopes,
  Table,
} from 'sequelize-typescript';

import { Role } from './role.model.js';
import { Address } from './address.model.js';
import { FamilyDetails } from './family-details.model.js';
import type { Relation } from '../../common/relation.type.js';

@DefaultScope(() => ({
  attributes: {
    exclude: ['password'],
  },
}))
@Scopes(() => ({
  withPassword: {
    attributes: {
      include: ['password'],
    },
  },
}))
@Table({
  tableName: 'users',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class User extends Model {
  @Column({
    type: DataType.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: string;

  @ForeignKey(() => Role)
  @Column({
    type: DataType.BIGINT.UNSIGNED,
    allowNull: false,
  })
  declare role_id: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  declare name: string;

  @Column({
    type: DataType.STRING(150),
    allowNull: false,
    unique: true,
  })
  declare email: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  declare password: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: true,
  })
  declare mobile_number: string | null;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
    defaultValue: 'active',
  })
  declare status: string;

  @Column({
    type: DataType.BIGINT.UNSIGNED,
    allowNull: true,
  })
  declare created_by: string | null;

  @Column({
    type: DataType.BIGINT.UNSIGNED,
    allowNull: true,
  })
  declare updated_by: string | null;

  @BelongsTo(() => Role)
  declare role: Relation<Role>;

  @HasMany(() => Address)
  declare addresses: Relation<Address[]>;

  @HasOne(() => FamilyDetails)
  declare family_details: Relation<FamilyDetails>;
}