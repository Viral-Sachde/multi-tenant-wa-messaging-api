import { WahaService } from '../waha/waha.service';
export declare class IntegrationsController {
    private readonly wahaService;
    constructor(wahaService: WahaService);
    checkWahaHealth(): Promise<{
        connected: boolean;
        message: string;
        baseUrl: string;
        timestamp: string;
    }>;
}
