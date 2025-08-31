import { UserRole } from './user-roles.enum';

export interface JwtPayload {
  sub: string; // user ID
  email: string;
  tenantId: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface RefreshTokenPayload {
  sub: string; // user ID
  tokenVersion: number;
  iat?: number;
  exp?: number;
}



