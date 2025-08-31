import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../../common/decorators/roles.decorator';
import { UserRole, PLATFORM_ADMIN_ROLE } from '../../common/types/user-roles.enum';
import { JwtPayload } from '../../common/types/jwt-payload.interface';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<(UserRole | string)[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: JwtPayload = request.user;

    if (!user) {
      return false;
    }

    // Special handling for platform admin role
    if (requiredRoles.includes(PLATFORM_ADMIN_ROLE)) {
      // For now, platform admin is determined by email domain or specific users
      // In production, you might have a separate platform_admins table
      return user.email.endsWith('@platform.admin') || user.email === 'platform@admin.com';
    }

    return requiredRoles.some((role) => user.role === role);
  }
}