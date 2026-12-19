import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
} from 'sequelize-typescript';

import { User } from './user.model.js';
import type { Relation } from '../../common/relation.type.js';

@Table({
  tableName: 'addresses',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
})
export class Address extends Model {
  @Column({
    type: DataType.BIGINT.UNSIGNED,
    primaryKey: true,
    autoIncrement: true,
  })
  declare id: string;

  @ForeignKey(() => User)
  @Column({
    type: DataType.BIGINT.UNSIGNED,
    allowNull: false,
  })
  declare user_id: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: false,
  })
  declare address_line_1: string;

  @Column({
    type: DataType.STRING(255),
    allowNull: true,
  })
  declare address_line_2: string | null;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  declare city: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  declare state: string;

  @Column({
    type: DataType.STRING(100),
    allowNull: false,
  })
  declare country: string;

  @Column({
    type: DataType.STRING(20),
    allowNull: false,
  })
  declare pincode: string;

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

  @BelongsTo(() => User)
  declare user: Relation<User>;
}