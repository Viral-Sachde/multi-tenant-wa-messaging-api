import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Tenant } from '../common/decorators/tenant.decorator';
import { UserRole } from '../common/types/user-roles.enum';
import { TenantContext } from '../common/types/tenant-context.interface';

@ApiTags('Users')
@ApiBearerAuth()
@Controller('users')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  @Roles(UserRole.TENANT_ADMIN)
  @ApiOperation({ summary: 'Create user in tenant (Tenant Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'User created successfully',
    schema: {
      example: {
        id: 'user_123',
        email: 'manager@demo.com',
        role: 'MANAGER',
        createdAt: '2025-08-30T10:00:00.000Z',
        updatedAt: '2025-08-30T10:00:00.000Z',
        tenant: {
          id: 'tenant_123',
          name: 'Demo Company',
        },
      },
    },
  })
  @ApiResponse({ status: 409, description: 'User with email already exists' })
  create(@Body() createUserDto: CreateUserDto, @Tenant() tenant: TenantContext) {
    return this.usersService.create(createUserDto, tenant.tenantId);
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved',
    schema: {
      example: {
        id: 'user_123',
        email: 'admin@demo.com',
        role: 'TENANT_ADMIN',
        createdAt: '2025-08-30T10:00:00.000Z',
        updatedAt: '2025-08-30T10:00:00.000Z',
        tenant: {
          id: 'tenant_123',
          name: 'Demo Company',
        },
      },
    },
  })
  findMe(@Tenant('userId') userId: string) {
    return this.usersService.findMe(userId);
  }
}