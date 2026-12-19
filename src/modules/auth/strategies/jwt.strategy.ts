import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

import { User } from '../../../database/models/user.model.js';
import { Role } from '../../../database/models/role.model.js';

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role_id: string;
  permissions: string[];
}

interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.getOrThrow<string>('JWT_SECRET'),
    });
  }

  async validate(payload: JwtPayload): Promise<AuthenticatedUser> {
    const user = await User.findByPk(payload.sub);

    if (!user || user.status !== 'active') {
      throw new UnauthorizedException('User is inactive or does not exist');
    }

    const role = await Role.findByPk(user.role_id);

    if (!role) {
      throw new UnauthorizedException('User role not found');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role_id: user.role_id,
      permissions: role.permissions,
    };
  }
}