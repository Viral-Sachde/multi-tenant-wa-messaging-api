import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { WahaService } from '../waha/waha.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('Integrations')
@ApiBearerAuth()
@Controller('integrations')
@UseGuards(JwtAuthGuard)
export class IntegrationsController {
  constructor(private readonly wahaService: WahaService) {}

  @Get('waha/health')
  @ApiOperation({ summary: 'Check WAHA base URL + auth works' })
  @ApiResponse({
    status: 200,
    description: 'WAHA is accessible',
    schema: {
      example: {
        connected: true,
        message: 'WAHA API is accessible',
        baseUrl: 'http://localhost:3001',
        timestamp: '2025-08-30T10:00:00.000Z',
      },
    },
  })
  @ApiResponse({
    status: 500,
    description: 'WAHA is not accessible',
    schema: {
      example: {
        connected: false,
        message: 'WAHA API is not accessible: Connection refused',
        baseUrl: 'http://localhost:3001',
        timestamp: '2025-08-30T10:00:00.000Z',
      },
    },
  })
  checkWahaHealth() {
    return this.wahaService.checkHealth();
  }
}