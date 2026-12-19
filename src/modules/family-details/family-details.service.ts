
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Op,
  UniqueConstraintError,
  type WhereOptions,
} from 'sequelize';

import { FamilyDetails } from '../../database/models/family-details.model.js';
import { User } from '../../database/models/user.model.js';

import { CreateFamilyDetailsDto } from './dto/create-family-details.dto.js';
import { UpdateFamilyDetailsDto } from './dto/update-family-details.dto.js';
import { ListFamilyDetailsDto } from './dto/list-family-details.dto.js';

@Injectable()
export class FamilyDetailsService {
  async create(dto: CreateFamilyDetailsDto, currentUserId: string) {
    const user = await User.findByPk(dto.user_id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    try {
      const familyDetails = await FamilyDetails.create({
        ...dto,
        created_by: currentUserId,
        updated_by: currentUserId,
      });

      return this.findOne(familyDetails.id);
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new ConflictException(
          'Family details already exist for this user',
        );
      }

      throw error;
    }
  }

  async findAll(query: ListFamilyDetailsDto) {
    const { page, limit, search, user_id, marital_status } = query;
    const offset = (page - 1) * limit;

    const where: WhereOptions = {
      ...(user_id && { user_id }),
      ...(marital_status && { marital_status }),
      ...(search && {
        [Op.or]: [
          { father_name: { [Op.like]: `%${search}%` } },
          { mother_name: { [Op.like]: `%${search}%` } },
          { spouse_name: { [Op.like]: `%${search}%` } },
        ],
      }),
    };

    const { rows, count } = await FamilyDetails.findAndCountAll({
      where,
      attributes: [
        'id',
        'user_id',
        'father_name',
        'mother_name',
        'marital_status',
        'spouse_name',
        'created_by',
        'updated_by',
        'created_at',
        'updated_at',
      ],
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email', 'mobile_number'],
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
    const familyDetails = await FamilyDetails.findByPk(id, {
      attributes: [
        'id',
        'user_id',
        'father_name',
        'mother_name',
        'marital_status',
        'spouse_name',
        'created_by',
        'updated_by',
        'created_at',
        'updated_at',
      ],
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email', 'mobile_number'],
        },
      ],
    });

    if (!familyDetails) {
      throw new NotFoundException('Family details not found');
    }

    return familyDetails;
  }

  async update(
    id: string,
    dto: UpdateFamilyDetailsDto,
    currentUserId: string,
  ) {
    const familyDetails = await FamilyDetails.findByPk(id);

    if (!familyDetails) {
      throw new NotFoundException('Family details not found');
    }

    if (Object.keys(dto).length === 0) {
      throw new ConflictException('No update fields provided');
    }

    if (dto.user_id) {
      const user = await User.findByPk(dto.user_id);

      if (!user) {
        throw new NotFoundException('User not found');
      }
    }

    try {
      await familyDetails.update({
        ...dto,
        updated_by: currentUserId,
      });

      return this.findOne(id);
    } catch (error) {
      if (error instanceof UniqueConstraintError) {
        throw new ConflictException(
          'Family details already exist for this user',
        );
      }

      throw error;
    }
  }

  async remove(id: string) {
    const familyDetails = await FamilyDetails.findByPk(id);

    if (!familyDetails) {
      throw new NotFoundException('Family details not found');
    }

    await familyDetails.destroy();

    return {
      message: 'Family details deleted successfully',
    };
  }
}
