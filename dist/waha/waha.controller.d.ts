import { WahaService } from './waha.service';
import { CreateSessionDto } from './dto/create-session.dto';
import { TenantContext } from '../common/types/tenant-context.interface';
export declare class WahaController {
    private readonly wahaService;
    constructor(wahaService: WahaService);
    create(createSessionDto: CreateSessionDto, tenant: TenantContext): Promise<{
        id: string;
        externalSessionId: string;
        status: string;
        meta: import("@prisma/client/runtime/library").JsonValue;
        createdAt: Date;
    }>;
    findAll(tenant: TenantContext): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        externalSessionId: string;
        status: string;
        meta: import("@prisma/client/runtime/library").JsonValue;
        lastQr: string;
    }[]>;
    stop(id: string, tenant: TenantContext): Promise<{
        id: string;
        externalSessionId: string;
        status: string;
    }>;
}
