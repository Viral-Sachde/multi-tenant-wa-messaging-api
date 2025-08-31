import { Injectable, Logger, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { WahaConfig } from '../config/waha.config';
import { CreateSessionDto } from './dto/create-session.dto';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class WahaService {
  private readonly logger = new Logger(WahaService.name);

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

  async createSession(createSessionDto: CreateSessionDto, tenantId: string) {
    const { name, engine, webhook } = createSessionDto;

    try {
      // Create session in WAHA
      const wahaResponse = await firstValueFrom(
        this.httpService.post(
          `${this.wahaConfig.baseUrl}/api/sessions`,
          {
            name,
            config: {
              engine: engine || 'WEBJS',
              webhook: webhook || null,
            },
          },
          { headers: this.getHeaders() }
        )
      );

      // Store session in database
      const session = await this.prisma.wahaSession.create({
        data: {
          externalSessionId: name,
          tenantId,
          status: 'STOPPED',
          meta: {
            engine: engine || 'WEBJS',
            webhook: webhook || null,
          },
        },
      });

      this.logger.log(`Created WAHA session: ${name} for tenant: ${tenantId}`);

      return {
        id: session.id,
        externalSessionId: session.externalSessionId,
        status: session.status,
        meta: session.meta,
        createdAt: session.createdAt,
      };
    } catch (error) {
      this.logger.error(`Failed to create WAHA session: ${error.message}`, error.stack);
      throw new BadRequestException(`Failed to create session: ${error.response?.data?.message || error.message}`);
    }
  }

  async getSessions(tenantId: string) {
    const sessions = await this.prisma.wahaSession.findMany({
      where: { tenantId },
      select: {
        id: true,
        externalSessionId: true,
        status: true,
        meta: true,
        lastQr: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Sync with WAHA status for active sessions
    for (const session of sessions) {
      try {
        const wahaStatus = await this.getSessionStatus(session.externalSessionId);
        if (wahaStatus && wahaStatus.status !== session.status) {
          await this.prisma.wahaSession.update({
            where: { id: session.id },
            data: { status: wahaStatus.status },
          });
          session.status = wahaStatus.status;
        }
      } catch (error) {
        this.logger.warn(`Failed to sync session status for ${session.externalSessionId}: ${error.message}`);
      }
    }

    return sessions;
  }

  async stopSession(sessionId: string, tenantId: string) {
    const session = await this.prisma.wahaSession.findFirst({
      where: { id: sessionId, tenantId },
    });

    if (!session) {
      throw new BadRequestException('Session not found');
    }

    try {
      // Stop session in WAHA
      await firstValueFrom(
        this.httpService.post(
          `${this.wahaConfig.baseUrl}/api/sessions/${session.externalSessionId}/stop`,
          {},
          { headers: this.getHeaders() }
        )
      );

      // Update status in database
      const updatedSession = await this.prisma.wahaSession.update({
        where: { id: sessionId },
        data: { status: 'STOPPED' },
      });

      this.logger.log(`Stopped WAHA session: ${session.externalSessionId}`);

      return {
        id: updatedSession.id,
        externalSessionId: updatedSession.externalSessionId,
        status: updatedSession.status,
      };
    } catch (error) {
      this.logger.error(`Failed to stop WAHA session: ${error.message}`, error.stack);
      throw new BadRequestException(`Failed to stop session: ${error.response?.data?.message || error.message}`);
    }
  }

  async getSessionStatus(externalSessionId: string) {
    try {
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.wahaConfig.baseUrl}/api/sessions/${externalSessionId}`,
          { headers: this.getHeaders() }
        )
      );
      return response.data;
    } catch (error) {
      this.logger.warn(`Failed to get session status for ${externalSessionId}: ${error.message}`);
      return null;
    }
  }

  async checkHealth() {
    try {
      const response = await firstValueFrom(
        this.httpService.get(
          `${this.wahaConfig.baseUrl}/api/sessions`,
          { 
            headers: this.getHeaders(),
            timeout: 5000,
          }
        )
      );

      return {
        connected: true,
        message: 'WAHA API is accessible',
        baseUrl: this.wahaConfig.baseUrl,
        timestamp: new Date().toISOString(),
      };
    } catch (error) {
      this.logger.error(`WAHA health check failed: ${error.message}`);
      throw new InternalServerErrorException({
        connected: false,
        message: `WAHA API is not accessible: ${error.message}`,
        baseUrl: this.wahaConfig.baseUrl,
        timestamp: new Date().toISOString(),
      });
    }
  }
}