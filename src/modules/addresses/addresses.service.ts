
import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Op,
  type WhereOptions,
} from 'sequelize';

import { Address } from '../../database/models/address.model.js';
import { User } from '../../database/models/user.model.js';

import { CreateAddressDto } from './dto/create-address.dto.js';
import { UpdateAddressDto } from './dto/update-address.dto.js';
import { ListAddressesDto } from './dto/list-addresses.dto.js';

@Injectable()
export class AddressesService {
  async create(dto: CreateAddressDto, currentUserId: string) {
    const user = await User.findByPk(dto.user_id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const address = await Address.create({
      ...dto,
      address_line_2: dto.address_line_2 ?? null,
      created_by: currentUserId,
      updated_by: currentUserId,
    });

    return this.findOne(address.id);
  }

  async findAll(query: ListAddressesDto) {
    const { page, limit, search, user_id } = query;
    const offset = (page - 1) * limit;

    const where: WhereOptions = {
      ...(user_id && { user_id }),
      ...(search && {
        [Op.or]: [
          { address_line_1: { [Op.like]: `%${search}%` } },
          { address_line_2: { [Op.like]: `%${search}%` } },
          { city: { [Op.like]: `%${search}%` } },
          { state: { [Op.like]: `%${search}%` } },
          { country: { [Op.like]: `%${search}%` } },
          { pincode: { [Op.like]: `%${search}%` } },
        ],
      }),
    };

    const { rows, count } = await Address.findAndCountAll({
      where,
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
    const address = await Address.findByPk(id, {
      include: [
        {
          model: User,
          attributes: ['id', 'name', 'email', 'mobile_number'],
        },
      ],
    });

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    return address;
  }

  async update(
    id: string,
    dto: UpdateAddressDto,
    currentUserId: string,
  ) {
    const address = await Address.findByPk(id);

    if (!address) {
      throw new NotFoundException('Address not found');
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

    await address.update({
      ...dto,
      updated_by: currentUserId,
    });

    return this.findOne(id);
  }

  async remove(id: string) {
    const address = await Address.findByPk(id);

    if (!address) {
      throw new NotFoundException('Address not found');
    }

    await address.destroy();

    return {
      message: 'Address deleted successfully',
    };
  }
}
