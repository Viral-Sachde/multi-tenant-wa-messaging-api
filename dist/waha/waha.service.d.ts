import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { WahaConfig } from '../config/waha.config';
import { CreateSessionDto } from './dto/create-session.dto';
export declare class WahaService {
    private httpService;
    private prisma;
    private wahaConfig;
    private readonly logger;
    constructor(httpService: HttpService, prisma: PrismaService, wahaConfig: WahaConfig);
    private getHeaders;
    createSession(createSessionDto: CreateSessionDto, tenantId: string): Promise<{
        id: string;
        externalSessionId: string;
        status: string;
        meta: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
    }>;
    getSessions(tenantId: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        externalSessionId: string;
        status: string;
        meta: import("@prisma/client/runtime/library").JsonValue;
        lastQr: string;
    }[]>;
    stopSession(sessionId: string, tenantId: string): Promise<{
        id: string;
        externalSessionId: string;
        status: string;
    }>;
    getSessionStatus(externalSessionId: string): Promise<any>;
    checkHealth(): Promise<{
        connected: boolean;
        message: string;
        baseUrl: string;
        timestamp: string;
    }>;
}
