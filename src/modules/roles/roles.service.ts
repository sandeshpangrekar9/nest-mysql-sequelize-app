
import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UniqueConstraintError, Op } from 'sequelize';

import { Role } from '../../database/models/role.model.js';
import { User } from '../../database/models/user.model.js';

import { CreateRoleDto } from './dto/create-role.dto.js';
import { UpdateRoleDto } from './dto/update-role.dto.js';
import { ListRolesDto } from './dto/list-roles.dto.js';

@Injectable()
export class RolesService {
  async create(dto: CreateRoleDto, userId: string) {
    try {
      const role = await Role.create({
        name: dto.name,
        permissions: dto.permissions ?? [],
        is_system: false,
        created_by: userId,
        updated_by: userId,
      });

      return role;
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new ConflictException('Role name already exists');
      }

      throw error;
    }
  }

  async findAll(query: ListRolesDto) {
    const { page, limit, search } = query;
    const offset = (page - 1) * limit;

    const where = search
      ? {
          name: {
            [Op.like]: `%${search}%`,
          },
        }
      : {};

    const { rows, count } = await Role.findAndCountAll({
      where,
      attributes: [
        'id',
        'name',
        'permissions',
        'is_system',
        'created_at',
        'updated_at',
      ],
      order: [['id', 'DESC']],
      limit,
      offset,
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
    const role = await Role.findByPk(id, {
      attributes: [
        'id',
        'name',
        'permissions',
        'is_system',
        'created_at',
        'updated_at',
      ],
    });

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    return role;
  }

  async update(id: string, dto: UpdateRoleDto, userId: string) {
    const role = await Role.findByPk(id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (role.is_system) {
      throw new ForbiddenException('System roles cannot be modified');
    }

    if (Object.keys(dto).length === 0) {
      throw new ConflictException('No update fields provided');
    }

    try {
      await role.update({
        ...dto,
        updated_by: userId,
      });

      return role;
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new ConflictException('Role name already exists');
      }

      throw error;
    }
  }

  async remove(id: string) {
    const role = await Role.findByPk(id);

    if (!role) {
      throw new NotFoundException('Role not found');
    }

    if (role.is_system) {
      throw new ForbiddenException('System roles cannot be deleted');
    }

    const assignedUsers = await User.count({
      where: { role_id: id },
    });

    if (assignedUsers > 0) {
      throw new ConflictException(
        'Cannot delete a role assigned to users',
      );
    }

    await role.destroy();

    return {
      message: 'Role deleted successfully',
    };
  }
}
