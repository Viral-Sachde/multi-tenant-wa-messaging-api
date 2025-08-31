import { Controller, Post, Body, Headers, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiHeader } from '@nestjs/swagger';
import { WebhooksService } from './webhooks.service';
import { WahaWebhookDto } from './dto/waha-webhook.dto';
import { Public } from '../common/decorators/public.decorator';

@ApiTags('Webhooks')
@Controller('webhooks')
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Public()
  @Post('waha')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ 
    summary: 'Receive WAHA webhooks (public endpoint with secret token header)',
    description: 'Processes incoming webhooks from WAHA for messages, session status, and QR codes',
  })
  @ApiHeader({
    name: 'Authorization',
    description: 'Webhook secret token',
    required: false,
  })
  @ApiResponse({
    status: 200,
    description: 'Webhook processed successfully',
    schema: {
      example: { status: 'processed' },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid webhook secret',
  })
  @ApiResponse({
    status: 400,
    description: 'Webhook processing failed',
  })
  async receiveWahaWebhook(
    @Body() webhookDto: WahaWebhookDto,
    @Headers('authorization') authHeader?: string,
  ) {
    return this.webhooksService.processWahaWebhook(webhookDto, authHeader);
  }
}