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
var WahaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WahaService = void 0;
const common_1 = require("@nestjs/common");
const axios_1 = require("@nestjs/axios");
const prisma_service_1 = require("../prisma/prisma.service");
const waha_config_1 = require("../config/waha.config");
const rxjs_1 = require("rxjs");
let WahaService = WahaService_1 = class WahaService {
    constructor(httpService, prisma, wahaConfig) {
        this.httpService = httpService;
        this.prisma = prisma;
        this.wahaConfig = wahaConfig;
        this.logger = new common_1.Logger(WahaService_1.name);
    }
    getHeaders() {
        return {
            'X-Api-Key': this.wahaConfig.apiKey,
            'Content-Type': 'application/json',
        };
    }
    async createSession(createSessionDto, tenantId) {
        const { name, engine, webhook } = createSessionDto;
        try {
            const wahaResponse = await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${this.wahaConfig.baseUrl}/api/sessions`, {
                name,
                config: {
                    engine: engine || 'WEBJS',
                    webhook: webhook || null,
                },
            }, { headers: this.getHeaders() }));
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
        }
        catch (error) {
            this.logger.error(`Failed to create WAHA session: ${error.message}`, error.stack);
            throw new common_1.BadRequestException(`Failed to create session: ${error.response?.data?.message || error.message}`);
        }
    }
    async getSessions(tenantId) {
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
            }
            catch (error) {
                this.logger.warn(`Failed to sync session status for ${session.externalSessionId}: ${error.message}`);
            }
        }
        return sessions;
    }
    async stopSession(sessionId, tenantId) {
        const session = await this.prisma.wahaSession.findFirst({
            where: { id: sessionId, tenantId },
        });
        if (!session) {
            throw new common_1.BadRequestException('Session not found');
        }
        try {
            await (0, rxjs_1.firstValueFrom)(this.httpService.post(`${this.wahaConfig.baseUrl}/api/sessions/${session.externalSessionId}/stop`, {}, { headers: this.getHeaders() }));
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
        }
        catch (error) {
            this.logger.error(`Failed to stop WAHA session: ${error.message}`, error.stack);
            throw new common_1.BadRequestException(`Failed to stop session: ${error.response?.data?.message || error.message}`);
        }
    }
    async getSessionStatus(externalSessionId) {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${this.wahaConfig.baseUrl}/api/sessions/${externalSessionId}`, { headers: this.getHeaders() }));
            return response.data;
        }
        catch (error) {
            this.logger.warn(`Failed to get session status for ${externalSessionId}: ${error.message}`);
            return null;
        }
    }
    async checkHealth() {
        try {
            const response = await (0, rxjs_1.firstValueFrom)(this.httpService.get(`${this.wahaConfig.baseUrl}/api/sessions`, {
                headers: this.getHeaders(),
                timeout: 5000,
            }));
            return {
                connected: true,
                message: 'WAHA API is accessible',
                baseUrl: this.wahaConfig.baseUrl,
                timestamp: new Date().toISOString(),
            };
        }
        catch (error) {
            this.logger.error(`WAHA health check failed: ${error.message}`);
            throw new common_1.InternalServerErrorException({
                connected: false,
                message: `WAHA API is not accessible: ${error.message}`,
                baseUrl: this.wahaConfig.baseUrl,
                timestamp: new Date().toISOString(),
            });
        }
    }
};
exports.WahaService = WahaService;
exports.WahaService = WahaService = WahaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [axios_1.HttpService,
        prisma_service_1.PrismaService,
        waha_config_1.WahaConfig])
], WahaService);
//# sourceMappingURL=waha.service.js.map