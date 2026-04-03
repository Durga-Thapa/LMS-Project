import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
  ForbiddenException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Reflector } from '@nestjs/core';
import { Role } from 'src/common/role.enum';
import { JwtPayload } from 'src/common/interface/jwtPayloadInterface';
import { ROLE_KEY } from 'src/common/guard/role.decorator';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private reflector: Reflector) {
    super();
  }

  handleRequest<TUser = any>(
    err: any,
    user: TUser,
    info: any,
    context: ExecutionContext,
  ): TUser {
    if (err || !user) {
      throw err ?? new UnauthorizedException();
    }

    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    const jwtUser = user as unknown as JwtPayload;

    if (requiredRoles && !requiredRoles.includes(jwtUser.role)) {
      console.log('inside auth guard', jwtUser);
      throw new ForbiddenException('Access denied');
    }

    return user;
  }
}
