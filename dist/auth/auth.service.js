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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const prisma_service_1 = require("../prisma/prisma.service");
const jwt_config_1 = require("../config/jwt.config");
const bcrypt = require("bcryptjs");
let AuthService = class AuthService {
    constructor(prisma, jwtService, jwtConfig) {
        this.prisma = prisma;
        this.jwtService = jwtService;
        this.jwtConfig = jwtConfig;
    }
    async login(loginDto) {
        const { email, password } = loginDto;
        const user = await this.prisma.user.findUnique({
            where: { email },
            include: { tenant: true },
        });
        if (!user) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
        if (!isPasswordValid) {
            throw new common_1.UnauthorizedException('Invalid credentials');
        }
        const payload = {
            sub: user.id,
            email: user.email,
            tenantId: user.tenantId,
            role: user.role,
        };
        const accessToken = this.jwtService.sign(payload);
        const refreshToken = this.jwtService.sign({ sub: user.id, tokenVersion: 1 }, {
            secret: this.jwtConfig.refreshSecret,
            expiresIn: this.jwtConfig.refreshExpiresIn,
        });
        return {
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                tenant: {
                    id: user.tenant.id,
                    name: user.tenant.name,
                },
            },
        };
    }
    async refresh(refreshDto) {
        const { refreshToken } = refreshDto;
        try {
            const payload = this.jwtService.verify(refreshToken, {
                secret: this.jwtConfig.refreshSecret,
            });
            const user = await this.prisma.user.findUnique({
                where: { id: payload.sub },
                include: { tenant: true },
            });
            if (!user) {
                throw new common_1.UnauthorizedException('Invalid refresh token');
            }
            const jwtPayload = {
                sub: user.id,
                email: user.email,
                tenantId: user.tenantId,
                role: user.role,
            };
            const accessToken = this.jwtService.sign(jwtPayload);
            return {
                accessToken,
                user: {
                    id: user.id,
                    email: user.email,
                    role: user.role,
                    tenant: {
                        id: user.tenant.id,
                        name: user.tenant.name,
                    },
                },
            };
        }
        catch (error) {
            throw new common_1.UnauthorizedException('Invalid refresh token');
        }
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        jwt_1.JwtService,
        jwt_config_1.JwtConfig])
], AuthService);
//# sourceMappingURL=auth.service.js.map