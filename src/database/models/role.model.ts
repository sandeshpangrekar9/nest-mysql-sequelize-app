import {
  Column,
  DataType,
  HasMany,
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from './user.model.js';
import type { Relation } from '../../common/relation.type.js';

@Table({
  tableName: 'roles',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class Role extends Model {
  @Column({
    type: DataType.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: string;

  @Column({
    type: DataType.STRING(50),
    allowNull: false,
    unique: true,
  })
  declare name: string;

  @Column({
    type: DataType.JSON,
    allowNull: false,
    defaultValue: [],
  })
  declare permissions: string[];

  @Column({
    type: DataType.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  })
  declare is_system: boolean;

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

  @HasMany(() => User)
  declare users: Relation<User[]>;
}