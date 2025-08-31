"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var WebhooksService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebhooksService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const messages_service_1 = require("../messages/messages.service");
const waha_config_1 = require("../config/waha.config");
let WebhooksService = WebhooksService_1 = class WebhooksService {
    constructor(prisma, messagesService, wahaConfig) {
        this.prisma = prisma;
        this.messagesService = messagesService;
        this.wahaConfig = wahaConfig;
        this.logger = new common_1.Logger(WebhooksService_1.name);
    }
    async processWahaWebhook(webhookDto, authHeader) {
        const expectedSecret = this.wahaConfig.webhookSecret;
        if (expectedSecret && authHeader !== expectedSecret) {
            this.logger.warn('Invalid webhook secret provided');
            throw new common_1.UnauthorizedException('Invalid webhook secret');
        }
        const { event, session, payload } = webhookDto;
        this.logger.log(`Received WAHA webhook: ${event} from session ${session}`);
        try {
            const wahaSession = await this.prisma.wahaSession.findFirst({
                where: { externalSessionId: session },
            });
            if (!wahaSession) {
                this.logger.warn(`Session ${session} not found in database`);
                return { status: 'session_not_found' };
            }
            switch (event) {
                case 'message':
                    if (payload.from && payload.body) {
                        await this.messagesService.storeInboundMessage(payload, wahaSession.tenantId, session);
                    }
                    break;
                case 'session.status':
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
        }
        catch (error) {
            this.logger.error(`Error processing webhook: ${error.message}`, error.stack);
            return { status: 'error', message: error.message };
        }
    }
};
exports.WebhooksService = WebhooksService;
exports.WebhooksService = WebhooksService = WebhooksService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        messages_service_1.MessagesService,
        waha_config_1.WahaConfig])
], WebhooksService);
//# sourceMappingURL=webhooks.service.js.map