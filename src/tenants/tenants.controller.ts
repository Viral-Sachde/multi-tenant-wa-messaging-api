import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { TenantsService } from './tenants.service';
import { CreateTenantDto } from './dto/create-tenant.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { PLATFORM_ADMIN_ROLE } from '../common/types/user-roles.enum';

@ApiTags('Tenants')
@ApiBearerAuth()
@Controller('tenants')
@UseGuards(JwtAuthGuard, RolesGuard)
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Post()
  @Roles(PLATFORM_ADMIN_ROLE)
  @ApiOperation({ summary: 'Create new tenant (Platform Admin only)' })
  @ApiResponse({
    status: 201,
    description: 'Tenant created successfully',
    schema: {
      example: {
        id: 'tenant_123',
        name: 'Acme Corporation',
        createdAt: '2025-08-30T10:00:00.000Z',
        updatedAt: '2025-08-30T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  @ApiResponse({ status: 403, description: 'Insufficient permissions' })
  create(@Body() createTenantDto: CreateTenantDto) {
    return this.tenantsService.create(createTenantDto);
  }

  @Get(':id')
  @Roles(PLATFORM_ADMIN_ROLE)
  @ApiOperation({ summary: 'Get tenant details (Platform Admin only)' })
  @ApiResponse({
    status: 200,
    description: 'Tenant details retrieved',
    schema: {
      example: {
        id: 'tenant_123',
        name: 'Acme Corporation',
        createdAt: '2025-08-30T10:00:00.000Z',
        updatedAt: '2025-08-30T10:00:00.000Z',
        _count: {
          users: 5,
          wahaSessions: 2,
          messages: 150,
        },
      },
    },
  })
  @ApiResponse({ status: 404, description: 'Tenant not found' })
  findOne(@Param('id') id: string) {
    return this.tenantsService.findOne(id);
  }
}