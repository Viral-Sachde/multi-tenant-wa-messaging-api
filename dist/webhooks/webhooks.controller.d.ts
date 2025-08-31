import { WebhooksService } from './webhooks.service';
import { WahaWebhookDto } from './dto/waha-webhook.dto';
export declare class WebhooksController {
    private readonly webhooksService;
    constructor(webhooksService: WebhooksService);
    receiveWahaWebhook(webhookDto: WahaWebhookDto, authHeader?: string): Promise<{
        status: string;
        message?: undefined;
    } | {
        status: string;
        message: any;
    }>;
}
