import { MessagesService } from './messages.service';
import { SendMessageDto } from './dto/send-message.dto';
import { MessageFilterDto } from './dto/message-filter.dto';
import { TenantContext } from '../common/types/tenant-context.interface';
export declare class MessagesController {
    private readonly messagesService;
    constructor(messagesService: MessagesService);
    send(sendMessageDto: SendMessageDto, tenant: TenantContext): Promise<{
        id: string;
        direction: import(".prisma/client").$Enums.MessageDirection;
        to: string;
        from: string;
        body: string;
        status: string;
        createdAt: Date;
    }>;
    findAll(filterDto: MessageFilterDto, tenant: TenantContext): Promise<{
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
}
