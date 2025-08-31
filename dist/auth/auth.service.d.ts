import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import { JwtConfig } from '../config/jwt.config';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
export declare class AuthService {
    private prisma;
    private jwtService;
    private jwtConfig;
    constructor(prisma: PrismaService, jwtService: JwtService, jwtConfig: JwtConfig);
    login(loginDto: LoginDto): Promise<{
        accessToken: string;
        refreshToken: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            tenant: {
                id: string;
                name: string;
            };
        };
    }>;
    refresh(refreshDto: RefreshDto): Promise<{
        accessToken: string;
        user: {
            id: string;
            email: string;
            role: import(".prisma/client").$Enums.UserRole;
            tenant: {
                id: string;
                name: string;
            };
        };
    }>;
}
