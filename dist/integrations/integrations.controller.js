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
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntegrationsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const waha_service_1 = require("../waha/waha.service");
const jwt_auth_guard_1 = require("../auth/guards/jwt-auth.guard");
let IntegrationsController = class IntegrationsController {
    constructor(wahaService) {
        this.wahaService = wahaService;
    }
    checkWahaHealth() {
        return this.wahaService.checkHealth();
    }
};
exports.IntegrationsController = IntegrationsController;
__decorate([
    (0, common_1.Get)('waha/health'),
    (0, swagger_1.ApiOperation)({ summary: 'Check WAHA base URL + auth works' }),
    (0, swagger_1.ApiResponse)({
        status: 200,
        description: 'WAHA is accessible',
        schema: {
            example: {
                connected: true,
                message: 'WAHA API is accessible',
                baseUrl: 'http://localhost:3001',
                timestamp: '2025-08-30T10:00:00.000Z',
            },
        },
    }),
    (0, swagger_1.ApiResponse)({
        status: 500,
        description: 'WAHA is not accessible',
        schema: {
            example: {
                connected: false,
                message: 'WAHA API is not accessible: Connection refused',
                baseUrl: 'http://localhost:3001',
                timestamp: '2025-08-30T10:00:00.000Z',
            },
        },
    }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], IntegrationsController.prototype, "checkWahaHealth", null);
exports.IntegrationsController = IntegrationsController = __decorate([
    (0, swagger_1.ApiTags)('Integrations'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('integrations'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __metadata("design:paramtypes", [waha_service_1.WahaService])
], IntegrationsController);
//# sourceMappingURL=integrations.controller.js.map