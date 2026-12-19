
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  Op,
  UniqueConstraintError,
  type WhereOptions,
} from 'sequelize';
import bcrypt from 'bcrypt';

import { User } from '../../database/models/user.model.js';
import { Role } from '../../database/models/role.model.js';

import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { ListUsersDto } from './dto/list-users.dto.js';

@Injectable()
export class UsersService {
  constructor(private readonly configService: ConfigService) {}

  private get bcryptRounds(): number {
    return Number(this.configService.get<string>('BCRYPT_ROUNDS') ?? 12);
  }

  async create(dto: CreateUserDto, currentUserId: string) {
    const role = await Role.findByPk(dto.role_id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (role.is_system) {
      throw new ForbiddenException('Cannot assign a system role');
    }

    const password = await bcrypt.hash(
      dto.password,
      this.bcryptRounds,
    );

    try {
      const user = await User.create({
        name: dto.name,
        email: dto.email,
        password,
        role_id: dto.role_id,
        mobile_number: dto.mobile_number ?? null,
        status: dto.status ?? 'active',
        created_by: currentUserId,
        updated_by: currentUserId,
      });

      return this.findOne(user.id);
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new ConflictException('Email already exists');
      }

      throw error;
    }
  }

  async findAll(query: ListUsersDto) {
    const { page, limit, search, status } = query;
    const offset = (page - 1) * limit;

    const where: WhereOptions = {
      ...(search && {
        [Op.or]: [
          { name: { [Op.like]: `%${search}%` } },
          { email: { [Op.like]: `%${search}%` } },
        ],
      }),
      ...(status && { status }),
    };

    const { rows, count } = await User.findAndCountAll({
      where,
      attributes: [
        'id',
        'role_id',
        'name',
        'email',
        'mobile_number',
        'status',
        'created_by',
        'updated_by',
        'created_at',
        'updated_at',
      ],
      include: [
        {
          model: Role,
          attributes: ['id', 'name'],
        },
      ],
      order: [['id', 'DESC']],
      limit,
      offset,
      distinct: true,
    });

    return {
      data: rows,
      meta: {
        total: count,
        page,
        limit,
        total_pages: Math.ceil(count / limit),
      },
    };
  }

  async findOne(id: string) {
    const user = await User.findByPk(id, {
      attributes: [
        'id',
        'role_id',
        'name',
        'email',
        'mobile_number',
        'status',
        'created_by',
        'updated_by',
        'created_at',
        'updated_at',
      ],
      include: [
        {
          model: Role,
          attributes: ['id', 'name', 'permissions'],
        },
      ],
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async update(
    id: string,
    dto: UpdateUserDto,
    currentUserId: string,
  ) {
    const user = await User.findByPk(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const currentRole = await Role.findByPk(user.role_id);

    if (currentRole?.is_system) {
      throw new ForbiddenException(
        'System administrator cannot be modified',
      );
    }

    if (Object.keys(dto).length === 0) {
      throw new ConflictException('No update fields provided');
    }

    if (dto.role_id) {
      const newRole = await Role.findByPk(dto.role_id);

      if (!newRole) {
        throw new NotFoundException('Role not found');
      }

      if (newRole.is_system) {
        throw new ForbiddenException('Cannot assign a system role');
      }
    }

    const updateData: Record<string, unknown> = {
      ...dto,
      updated_by: currentUserId,
    };

    if (dto.password) {
      updateData.password = await bcrypt.hash(
        dto.password,
        this.bcryptRounds,
      );
    }

    try {
      await user.update(updateData);
      return this.findOne(id);
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new ConflictException('Email already exists');
      }

      throw error;
    }
  }

  async remove(id: string, currentUserId: string) {
    const user = await User.findByPk(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.id === currentUserId) {
      throw new ForbiddenException(
        'You cannot delete your own account',
      );
    }

    const role = await Role.findByPk(user.role_id);

    if (role?.is_system) {
      throw new ForbiddenException(
        'System administrator cannot be deleted',
      );
    }

    await user.destroy();

    return {
      message: 'User deleted successfully',
    };
  }
}
