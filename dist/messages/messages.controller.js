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
exports.MessagesController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const messages_service_1 = require("./messages.service");
const send_message_dto_1 = require("./dto/send-message.dto");
const message_filter_dto_1 = require("./dto/message-filter.dto");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
const roles_guard_1 = require("../auth/guards/roles.guard");
const tenant_guard_1 = require("../auth/guards/tenant.guard");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const tenant_decorator_1 = require("../common/decorators/tenant.decorator");
const user_roles_enum_1 = require("../common/types/user-roles.enum");
let MessagesController = class MessagesController {
    constructor(messagesService) {
        this.messagesService = messagesService;
    }
    send(sendMessageDto, tenant) {
        return this.messagesService.sendMessage(sendMessageDto, tenant.tenantId);
    }
    findAll(filterDto, tenant) {
        return this.messagesService.getMessages(filterDto, tenant.tenantId);
    }
};
exports.MessagesController = MessagesController;
__decorate([
    (0, common_1.Post)('send'),
    (0, roles_decorator_1.Roles)(user_roles_enum_1.UserRole.TENANT_ADMIN, user_roles_enum_1.UserRole.MANAGER, user_roles_enum_1.UserRole.AGENT),
    (0, swagger_1.ApiOperation)({ summary: 'Send text message to phone number through tenant\'s session' }),
    (0, swagger_1.ApiResponse)({
        status: 201,
        description: 'Message sent successfully',
        schema: {
            example: {
                id: 'msg_123',
                direction: 'OUT',
                to: '+1234567890',
                from: 'session_001',
                body: 'Hello! This is a test message.',
                status: 'SENT',
                createdAt: '2025-08-30T10:00:00.000Z',
            },
        },
    }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'No active session found or failed to send' }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, tenant_decorator_1.Tenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [send_message_dto_1.SendMessageDto, Object]),
    __metadata("design:returntype", void 0)
], MessagesController.prototype, "send", null);
__decorate([
    (0, common_1.Get)(),
    (0, roles_decorator_1.Roles)(user_roles_enum_1.UserRole.TENANT_ADMIN, user_roles_enum_1.UserRole.MANAGER, user_roles_enum_1.UserRole.AGENT, user_roles_enum_1.UserRole.AUDITOR),
    (0, swagger_1.ApiOperation)({ summary: 'Get message history with filters and pagination' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'Messages retrieved successfully',
        schema: {
            example: {
                data: [
                    {
                        id: 'msg_123',
                        direction: 'OUT',
                        to: '+1234567890',
                        from: 'session_001',
                        body: 'Hello! This is a test message.',
                        status: 'SENT',
                        session: 'session_001',
                        createdAt: '2025-08-30T10:00:00.000Z',
                    },
                ],
                meta: {
                    page: 1,
                    limit: 20,
                    total: 1,
                    totalPages: 1,
                },
            },
        },
    }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, tenant_decorator_1.Tenant)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [message_filter_dto_1.MessageFilterDto, Object]),
    __metadata("design:returntype", void 0)
], MessagesController.prototype, "findAll", null);
exports.MessagesController = MessagesController = __decorate([
    (0, swagger_1.ApiTags)('Messages'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('messages'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, tenant_guard_1.TenantGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [messages_service_1.MessagesService])
], MessagesController);
//# sourceMappingURL=messages.controller.js.map