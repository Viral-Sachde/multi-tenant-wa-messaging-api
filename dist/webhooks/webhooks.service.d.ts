import { PrismaService } from '../prisma/prisma.service';
import { MessagesService } from '../messages/messages.service';
import { WahaConfig } from '../config/waha.config';
import { WahaWebhookDto } from './dto/waha-webhook.dto';
export declare class WebhooksService {
    private prisma;
    private messagesService;
    private wahaConfig;
    private readonly logger;
    constructor(prisma: PrismaService, messagesService: MessagesService, wahaConfig: WahaConfig);
    processWahaWebhook(webhookDto: WahaWebhookDto, authHeader?: string): Promise<{
        status: string;
        message?: undefined;
    } | {
        status: string;
        message: any;
    }>;
}
