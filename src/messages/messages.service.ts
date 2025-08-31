import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { WahaConfig } from '../config/waha.config';
import { SendMessageDto } from './dto/send-message.dto';
import { MessageFilterDto } from './dto/message-filter.dto';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class MessagesService {
  private readonly logger = new Logger(MessagesService.name);

  constructor(
    private httpService: HttpService,
    private prisma: PrismaService,
    private wahaConfig: WahaConfig,
  ) {}

  private getHeaders() {
    return {
      'X-Api-Key': this.wahaConfig.apiKey,
      'Content-Type': 'application/json',
    };
  }

  async sendMessage(sendMessageDto: SendMessageDto, tenantId: string) {
    const { to, text, sessionId } = sendMessageDto;

    // Find session to use
    let session;
    if (sessionId) {
      session = await this.prisma.wahaSession.findFirst({
        where: { externalSessionId: sessionId, tenantId },
      });
    } else {
      // Use first available session
      session = await this.prisma.wahaSession.findFirst({
        where: { tenantId, status: { in: ['WORKING', 'SCAN_QR_CODE'] } },
        orderBy: { createdAt: 'desc' },
      });
    }

    if (!session) {
      throw new BadRequestException('No active session found for this tenant');
    }

    try {
      // Send message via WAHA
      const wahaResponse = await firstValueFrom(
        this.httpService.post(
          `${this.wahaConfig.baseUrl}/api/sendText`,
          {
            session: session.externalSessionId,
            chatId: `${to.replace('+', '')}@c.us`,
            text,
          },
          { headers: this.getHeaders() }
        )
      );

      // Store message in database
      const message = await this.prisma.message.create({
        data: {
          tenantId,
          sessionId: session.id,
          direction: 'OUT',
          toMsisdn: to,
          fromMsisdn: session.externalSessionId,
          body: text,
          status: 'SENT',
          raw: wahaResponse.data,
        },
      });

      this.logger.log(`Message sent from ${session.externalSessionId} to ${to}`);

      return {
        id: message.id,
        direction: message.direction,
        to: message.toMsisdn,
        from: message.fromMsisdn,
        body: message.body,
        status: message.status,
        createdAt: message.createdAt,
      };
    } catch (error) {
      this.logger.error(`Failed to send message: ${error.message}`, error.stack);
      throw new BadRequestException(`Failed to send message: ${error.response?.data?.message || error.message}`);
    }
  }

  async getMessages(filterDto: MessageFilterDto, tenantId: string) {
    const { page = 1, limit = 20, phone, direction, sessionId } = filterDto;
    const skip = (page - 1) * limit;

    // Build where conditions
    const where: any = { tenantId };

    if (phone) {
      where.OR = [
        { toMsisdn: { contains: phone } },
        { fromMsisdn: { contains: phone } },
      ];
    }

    if (direction) {
      where.direction = direction;
    }

    if (sessionId) {
      const session = await this.prisma.wahaSession.findFirst({
        where: { externalSessionId: sessionId, tenantId },
      });
      if (session) {
        where.sessionId = session.id;
      }
    }

    // Get messages with pagination
    const [messages, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        include: {
          session: {
            select: {
              externalSessionId: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.message.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      data: messages.map(message => ({
        id: message.id,
        direction: message.direction,
        to: message.toMsisdn,
        from: message.fromMsisdn,
        body: message.body,
        status: message.status,
        session: message.session.externalSessionId,
        createdAt: message.createdAt,
      })),
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async storeInboundMessage(messageData: any, tenantId: string, sessionId: string) {
    try {
      const session = await this.prisma.wahaSession.findFirst({
        where: { externalSessionId: sessionId, tenantId },
      });

      if (!session) {
        this.logger.warn(`Session ${sessionId} not found for tenant ${tenantId}`);
        return;
      }

      // Extract phone number from chatId (e.g., "1234567890@c.us" -> "+1234567890")
      const fromNumber = messageData.from?.replace('@c.us', '').replace(/^/, '+');
      const toNumber = messageData.to?.replace('@c.us', '').replace(/^/, '+');

      const message = await this.prisma.message.create({
        data: {
          tenantId,
          sessionId: session.id,
          direction: 'IN',
          toMsisdn: toNumber || sessionId,
          fromMsisdn: fromNumber || 'unknown',
          body: messageData.body || messageData.text || '',
          status: 'RECEIVED',
          raw: messageData,
        },
      });

      this.logger.log(`Inbound message stored: ${message.id} from ${fromNumber}`);
      return message;
    } catch (error) {
      this.logger.error(`Failed to store inbound message: ${error.message}`, error.stack);
    }
  } }