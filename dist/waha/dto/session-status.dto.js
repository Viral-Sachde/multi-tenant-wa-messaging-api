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
exports.SessionStatusDto = void 0;
const swagger_1 = require("@nestjs/swagger");
class SessionStatusDto {
}
exports.SessionStatusDto = SessionStatusDto;
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'session_001' }),
    __metadata("design:type", String)
], SessionStatusDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'WORKING' }),
    __metadata("design:type", String)
], SessionStatusDto.prototype, "status", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: 'WEBJS' }),
    __metadata("design:type", String)
], SessionStatusDto.prototype, "engine", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: null, required: false }),
    __metadata("design:type", String)
], SessionStatusDto.prototype, "webhook", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2025-08-30T10:00:00.000Z' }),
    __metadata("design:type", String)
], SessionStatusDto.prototype, "createdAt", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ example: '2025-08-30T10:00:00.000Z' }),
    __metadata("design:type", String)
], SessionStatusDto.prototype, "updatedAt", void 0);
//# sourceMappingURL=session-status.dto.js.map