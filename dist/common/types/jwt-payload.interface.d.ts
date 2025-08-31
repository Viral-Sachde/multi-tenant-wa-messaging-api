import { UserRole } from './user-roles.enum';
export interface JwtPayload {
    sub: string;
    email: string;
    tenantId: string;
    role: UserRole;
    iat?: number;
    exp?: number;
}
export interface RefreshTokenPayload {
    sub: string;
    tokenVersion: number;
    iat?: number;
    exp?: number;
}
