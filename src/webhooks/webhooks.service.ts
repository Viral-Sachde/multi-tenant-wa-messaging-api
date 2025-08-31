import { Injectable, Logger, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { MessagesService } from '../messages/messages.service';
import { WahaConfig } from '../config/waha.config';
import { WahaWebhookDto } from './dto/waha-webhook.dto';

@Injectable()
export class WebhooksService {
  private readonly logger = new Logger(WebhooksService.name);

  constructor(
    private prisma: PrismaService,
    private messagesService: MessagesService,
    private wahaConfig: WahaConfig,
  ) {}

  async processWahaWebhook(webhookDto: WahaWebhookDto, authHeader?: string) {
    // Validate webhook secret
    const expectedSecret = this.wahaConfig.webhookSecret;
    if (expectedSecret && authHeader !== expectedSecret) {
      this.logger.warn('Invalid webhook secret provided');
      throw new UnauthorizedException('Invalid webhook secret');
    }

    const { event, session, payload } = webhookDto;
    
    this.logger.log(`Received WAHA webhook: ${event} from session ${session}`);

    try {
      // Find session and tenant
      const wahaSession = await this.prisma.wahaSession.findFirst({
        where: { externalSessionId: session },
      });

      if (!wahaSession) {
        this.logger.warn(`Session ${session} not found in database`);
        return { status: 'session_not_found' };
      }

      // Process different event types
      switch (event) {
        case 'message':
          if (payload.from && payload.body) {
            await this.messagesService.storeInboundMessage(
              payload,
              wahaSession.tenantId,
              session
            );
          }
          break;

        case 'session.status':
          // Update session status
          await this.prisma.wahaSession.update({
            where: { id: wahaSession.id },
            data: { 
              status: payload.status || 'UNKNOWN',
              updatedAt: new Date(),
            },
          });
          this.logger.log(`Updated session ${session} status to ${payload.status}`);
          break;

        case 'qr':
          // Store QR code for session
          await this.prisma.wahaSession.update({
            where: { id: wahaSession.id },
            data: { 
              lastQr: payload.qr,
              status: 'SCAN_QR_CODE',
              updatedAt: new Date(),
            },
          });
          this.logger.log(`QR code updated for session ${session}`);
          break;

        case 'ready':
          // Session is ready
          await this.prisma.wahaSession.update({
            where: { id: wahaSession.id },
            data: { 
              status: 'WORKING',
              updatedAt: new Date(),
            },
          });
          this.logger.log(`Session ${session} is now ready`);
          break;

        case 'failed':
        case 'stopped':
          // Session failed or stopped
          await this.prisma.wahaSession.update({
            where: { id: wahaSession.id },
            data: { 
              status: 'STOPPED',
              updatedAt: new Date(),
            },
          });
          this.logger.log(`Session ${session} stopped or failed`);
          break;

        default:
          this.logger.log(`Unhandled webhook event: ${event}`);
      }

      return { status: 'processed' };
    } catch (error) {
      this.logger.error(`Error processing webhook: ${error.message}`, error.stack);
      return { status: 'error', message: error.message };
    }
  }
}