import 'dotenv/config';

import { Sequelize } from 'sequelize-typescript';

import { Role } from './models/role.model.js';
import { User } from './models/user.model.js';
import { Address } from './models/address.model.js';
import { FamilyDetails } from './models/family-details.model.js';

export const sequelize = new Sequelize({
  dialect: 'mysql',
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT || 3306),
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_DATABASE,
  logging: false,
  models: [
    Role,
    User,
    Address,
    FamilyDetails,
  ],
});