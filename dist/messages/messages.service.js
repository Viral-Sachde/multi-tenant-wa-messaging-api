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
var MessagesService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MessagesService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const prisma_service_1 = require("../prisma/prisma.service");
const waha_config_1 = require("../config/waha.config");
const rxjs_1 = require("rxjs");
let MessagesService = MessagesService_1 = class MessagesService {
    constructor(httpService, prisma, wahaConfig) {
        this.httpService = httpService;
        this.prisma = prisma;
        this.wahaConfig = wahaConfig;
        this.logger = new common_1.Logger(MessagesService_1.name);
    }
    getHeaders() {
        return {
            'X-Api-Key': this.wahaConfig.apiKey,
            'Content-Type': 'application/json',
        };
    }
    async sendMessage(sendMessageDto, tenantId) {
        const { to, text, sessionId } = sendMessageDto;
        let session;
        if (sessionId) {
            session = await this.prisma.wahaSession.findFirst({
                where: { externalSessionId: sessionId, tenantId },
            });
        }
        else {
            session = await this.prisma.wahaSession.findFirst({
                where: { tenantId, status: { in: ['WORKING', 'SCAN_QR_CODE'] } },
                orderBy: { createdAt: 'desc' },
            });
        }
        if (!session) {
            throw new common_1.BadRequestException('No active session found for this tenant');
        }
        try {
            const wahaResponse = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${this.wahaConfig.baseUrl}/api/sendText`, {
                session: session.externalSessionId,
                chatId: `${to.replace('+', '')}@c.us`,
                text,
            }, { headers: this.getHeaders() }));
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
        }
        catch (error) {
            this.logger.error(`Failed to send message: ${error.message}`, error.stack);
            throw new common_1.BadRequestException(`Failed to send message: ${error.response?.data?.message || error.message}`);
        }
    }
    async getMessages(filterDto, tenantId) {
        const { page = 1, limit = 20, phone, direction, sessionId } = filterDto;
        const skip = (page - 1) * limit;
        const where = { tenantId };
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
    async storeInboundMessage(messageData, tenantId, sessionId) {
        try {
            const session = await this.prisma.wahaSession.findFirst({
                where: { externalSessionId: sessionId, tenantId },
            });
            if (!session) {
                this.logger.warn(`Session ${sessionId} not found for tenant ${tenantId}`);
                return;
            }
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
        }
        catch (error) {
            this.logger.error(`Failed to store inbound message: ${error.message}`, error.stack);
        }
    }
};
exports.MessagesService = MessagesService;
exports.MessagesService = MessagesService = MessagesService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        prisma_service_1.PrismaService,
        waha_config_1.WahaConfig])
], MessagesService);
//# sourceMappingURL=messages.service.js.map