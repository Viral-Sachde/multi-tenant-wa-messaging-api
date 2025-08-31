import { HttpService } from '@nestjs/axios';
import { PrismaService } from '../prisma/prisma.service';
import { WahaConfig } from '../config/waha.config';
import { SendMessageDto } from './dto/send-message.dto';
import { MessageFilterDto } from './dto/message-filter.dto';
export declare class MessagesService {
    private httpService;
    private prisma;
    private wahaConfig;
    private readonly logger;
    constructor(httpService: HttpService, prisma: PrismaService, wahaConfig: WahaConfig);
    private getHeaders;
    sendMessage(sendMessageDto: SendMessageDto, tenantId: string): Promise<{
        id: string;
        direction: import(".prisma/client").$Enums.MessageDirection;
        to: string;
        from: string;
        body: string;
        status: string;
        createdAt: Date;
    }>;
    getMessages(filterDto: MessageFilterDto, tenantId: string): Promise<{
        data: {
            id: string;
            direction: import(".prisma/client").$Enums.MessageDirection;
            to: string;
            from: string;
            body: string;
            status: string;
            session: string;
            createdAt: Date;
        }[];
        meta: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    storeInboundMessage(messageData: any, tenantId: string, sessionId: string): Promise<{
        id: string;
        tenantId: string;
        createdAt: Date;
        status: string;
        sessionId: string;
        direction: import(".prisma/client").$Enums.MessageDirection;
        toMsisdn: string;
        fromMsisdn: string;
        body: string;
        raw: import("@prisma/client/runtime/library").JsonValue | null;
    }>;
}
