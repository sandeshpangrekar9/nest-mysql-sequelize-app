
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SequelizeModule } from '@nestjs/sequelize';

import { Role } from './models/role.model.js';
import { User } from './models/user.model.js';
import { Address } from './models/address.model.js';
import { FamilyDetails } from './models/family-details.model.js';

@Module({
  imports: [
    SequelizeModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        dialect: 'mysql',
        host: configService.get<string>('DB_HOST'),
        port: configService.get<number>('DB_PORT'),
        username: configService.get<string>('DB_USERNAME'),
        password: configService.get<string>('DB_PASSWORD'),
        database: configService.get<string>('DB_DATABASE'),
        models: [Role, User, Address, FamilyDetails],
        autoLoadModels: false,
        synchronize: false,
        logging: false,
      }),
    }),
  ],
})
export class DatabaseModule {}
