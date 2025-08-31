import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { WahaService } from './waha.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Tenant } from '../common/decorators/tenant.decorator';
import { UserRole } from '../common/types/user-roles.enum';
import { TenantContext } from '../common/types/tenant-context.interface';

@ApiTags('WAHA Sessions')
@ApiBearerAuth()
@Controller('waha/sessions')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class WahaController {
  constructor(private readonly wahaService: WahaService) {}

  @Post()
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Create and start new WAHA session' })
  @ApiResponse({
    status: 201,
    description: 'Session created successfully',
    schema: {
      example: {
        id: 'session_123',
        externalSessionId: 'session_001',
        status: 'STOPPED',
        meta: {
          engine: 'WEBJS',
          webhook: null,
        },
        createdAt: '2025-08-30T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Failed to create session' })
  create(@Body() createSessionDto: CreateSessionDto, @Tenant() tenant: TenantContext) {
    return this.wahaService.createSession(createSessionDto, tenant.tenantId);
  }

  @Get()
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT, UserRole.AUDITOR)
  @ApiOperation({ summary: 'List tenant\'s sessions' })
  @ApiResponse({
    status: 200,
    description: 'Sessions retrieved successfully',
    schema: {
      example: [
        {
          id: 'session_123',
          externalSessionId: 'session_001',
          status: 'WORKING',
          meta: {
            engine: 'WEBJS',
            webhook: null,
          },
          lastQr: 'data:image/png;base64,iVBORw0KGgoA...',
          createdAt: '2025-08-30T10:00:00.000Z',
          updatedAt: '2025-08-30T10:00:00.000Z',
        },
      ],
    },
  })
  findAll(@Tenant() tenant: TenantContext) {
    return this.wahaService.getSessions(tenant.tenantId);
  }

  @Post(':id/stop')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER)
  @ApiOperation({ summary: 'Stop session' })
  @ApiResponse({
    status: 200,
    description: 'Session stopped successfully',
    schema: {
      example: {
        id: 'session_123',
        externalSessionId: 'session_001',
        status: 'STOPPED',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'Session not found or failed to stop' })
  stop(@Param('id') id: string, @Tenant() tenant: TenantContext) {
    return this.wahaService.stopSession(id, tenant.tenantId);
  }
}