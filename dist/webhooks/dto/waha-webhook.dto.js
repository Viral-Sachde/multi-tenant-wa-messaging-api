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
exports.WahaWebhookDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class WahaWebhookDto {
}
exports.WahaWebhookDto = WahaWebhookDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'message' }),
    __metadata("design:type", String)
], WahaWebhookDto.prototype, "event", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'session_001' }),
    __metadata("design:type", String)
], WahaWebhookDto.prototype, "session", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'me' }),
    __metadata("design:type", String)
], WahaWebhookDto.prototype, "me", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({
        example: {
            id: 'msg_123',
            timestamp: 1693123456,
            from: '1234567890@c.us',
            to: 'session_001@c.us',
            body: 'Hello from WhatsApp!',
            hasMedia: false,
        },
    }),
    __metadata("design:type", Object)
], WahaWebhookDto.prototype, "payload", void 0);
//# sourceMappingURL=waha-webhook.dto.js.map