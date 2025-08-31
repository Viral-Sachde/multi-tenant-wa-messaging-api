import { Controller, Get, Post, Body, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';
import { MessageFilterDto } from './dto/message-filter.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { TenantGuard } from '../auth/guards/tenant.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Tenant } from '../common/decorators/tenant.decorator';
import { UserRole } from '../common/types/user-roles.enum';
import { TenantContext } from '../common/types/tenant-context.interface';

@ApiTags('Messages')
@ApiBearerAuth()
@Controller('messages')
@UseGuards(JwtAuthGuard, TenantGuard, RolesGuard)
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Post('send')
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT)
  @ApiOperation({ summary: 'Send text message to phone number through tenant\'s session' })
  @ApiResponse({
    status: 201,
    description: 'Message sent successfully',
    schema: {
      example: {
        id: 'msg_123',
        direction: 'OUT',
        to: '+1234567890',
        from: 'session_001',
        body: 'Hello! This is a test message.',
        status: 'SENT',
        createdAt: '2025-08-30T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({ status: 400, description: 'No active session found or failed to send' })
  send(@Body() sendMessageDto: SendMessageDto, @Tenant() tenant: TenantContext) {
    return this.messagesService.sendMessage(sendMessageDto, tenant.tenantId);
  }

  @Get()
  @Roles(UserRole.TENANT_ADMIN, UserRole.MANAGER, UserRole.AGENT, UserRole.AUDITOR)
  @ApiOperation({ summary: 'Get message history with filters and pagination' })
  @ApiResponse({
    status: 200,
    description: 'Messages retrieved successfully',
    schema: {
      example: {
        data: [
          {
            id: 'msg_123',
            direction: 'OUT',
            to: '+1234567890',
            from: 'session_001',
            body: 'Hello! This is a test message.',
            status: 'SENT',
            session: 'session_001',
            createdAt: '2025-08-30T10:00:00.000Z',
          },
        ],
        meta: {
          page: 1,
          limit: 20,
          total: 1,
          totalPages: 1,
        },
      },
    },
  })
  findAll(@Query() filterDto: MessageFilterDto, @Tenant() tenant: TenantContext) {
    return this.messagesService.getMessages(filterDto, tenant.tenantId);
  }
}