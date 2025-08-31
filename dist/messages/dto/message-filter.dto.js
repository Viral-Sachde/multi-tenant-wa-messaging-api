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
exports.MessageFilterDto = exports.MessageDirection = void 0;
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const swagger_1 = require("@nestjs/swagger");
var MessageDirection;
(function (MessageDirection) {
    MessageDirection["IN"] = "IN";
    MessageDirection["OUT"] = "OUT";
})(MessageDirection || (exports.MessageDirection = MessageDirection = {}));
class MessageFilterDto {
    constructor() {
        this.page = 1;
        this.limit = 20;
    }
}
exports.MessageFilterDto = MessageFilterDto;
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 1, description: 'Page number' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], MessageFilterDto.prototype, "page", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 20, description: 'Items per page' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_transformer_1.Type)(() => Number),
    (0, class_validator_1.IsInt)(),
    (0, class_validator_1.Min)(1),
    __metadata("design:type", Number)
], MessageFilterDto.prototype, "limit", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: '+1234567890', description: 'Filter by phone number' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MessageFilterDto.prototype, "phone", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ enum: MessageDirection, required: false, description: 'Filter by direction' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsEnum)(MessageDirection),
    __metadata("design:type", String)
], MessageFilterDto.prototype, "direction", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ required: false, example: 'session_001', description: 'Filter by session ID' }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], MessageFilterDto.prototype, "sessionId", void 0);
//# sourceMappingURL=message-filter.dto.js.map