import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '../../common/types/jwt-payload.interface';
import { TenantContext } from '../../common/types/tenant-context.interface';

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const user: JwtPayload = request.user;

    if (!user) {
      return false;
    }

    // Create tenant context from JWT payload
    const tenantContext: TenantContext = {
      userId: user.sub,
      tenantId: user.tenantId,
      role: user.role,
      email: user.email,
    };

    // Attach tenant context to request for use in controllers
    request.tenant = tenantContext;

    return true;
  }
}