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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WahaController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const waha_service_1 = require("./waha.service");
const create_session_dto_1 = require("./dto/create-session.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const tenant_guard_1 = require("../auth/guards/tenant.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const tenant_decorator_1 = require("../common/decorators/tenant.decorator");
const user_roles_enum_1 = require("../common/types/user-roles.enum");
let WahaController = class WahaController {
    constructor(wahaService) {
        this.wahaService = wahaService;
    }
    create(createSessionDto, tenant) {
        return this.wahaService.createSession(createSessionDto, tenant.tenantId);
    }
    findAll(tenant) {
        return this.wahaService.getSessions(tenant.tenantId);
    }
    stop(id, tenant) {
        return this.wahaService.stopSession(id, tenant.tenantId);
    }
};
exports.WahaController = WahaController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)(user_roles_enum_1.UserRole.TENANT_ADMIN, user_roles_enum_1.UserRole.MANAGER),
    (0, swagger_1.ApiOperation)({ summary: 'Create and start new WAHA session' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Session created successfully',
        schema: {
            example: {
                id: 'session_123',
                externalSessionId: 'session_001',
                status: 'STOPPED',
                meta: {
                    engine: 'WEBJS',
                    webhook: null,
                },
                createdAt: '2025-08-30T10:00:00.000Z',
            },
        },
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Failed to create session' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, tenant_decorator_1.Tenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_session_dto_1.CreateSessionDto, Object]),
    __metadata("design:returntype", void 0)
], WahaController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(user_roles_enum_1.UserRole.TENANT_ADMIN, user_roles_enum_1.UserRole.MANAGER, user_roles_enum_1.UserRole.AGENT, user_roles_enum_1.UserRole.AUDITOR),
    (0, swagger_1.ApiOperation)({ summary: 'List tenant\'s sessions' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Sessions retrieved successfully',
        schema: {
            example: [
                {
                    id: 'session_123',
                    externalSessionId: 'session_001',
                    status: 'WORKING',
                    meta: {
                        engine: 'WEBJS',
                        webhook: null,
                    },
                    lastQr: 'data:image/png;base64,iVBORw0KGgoA...',
                    createdAt: '2025-08-30T10:00:00.000Z',
                    updatedAt: '2025-08-30T10:00:00.000Z',
                },
            ],
        },
    }),
    __param(0, (0, tenant_decorator_1.Tenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], WahaController.prototype, "findAll", null);
__decorate([
    (0, common_1.Post)(':id/stop'),
    (0, roles_decorator_1.Roles)(user_roles_enum_1.UserRole.TENANT_ADMIN, user_roles_enum_1.UserRole.MANAGER),
    (0, swagger_1.ApiOperation)({ summary: 'Stop session' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Session stopped successfully',
        schema: {
            example: {
                id: 'session_123',
                externalSessionId: 'session_001',
                status: 'STOPPED',
            },
        },
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Session not found or failed to stop' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, tenant_decorator_1.Tenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], WahaController.prototype, "stop", null);
exports.WahaController = WahaController = __decorate([
    (0, swagger_1.ApiTags)('WAHA Sessions'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('waha/sessions'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [waha_service_1.WahaService])
], WahaController);
//# sourceMappingURL=waha.controller.js.map