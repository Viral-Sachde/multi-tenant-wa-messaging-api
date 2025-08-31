import { Injectable } from '@nestjs/common';

@Injectable()
export class JwtConfig {
  get secret(): string {
    return process.env.JWT_SECRET || 'default-secret';
  }

  get expiresIn(): string {
    return process.env.JWT_EXPIRES_IN || '15m';
  }

  get refreshSecret(): string {
    return process.env.REFRESH_TOKEN_SECRET || 'default-refresh-secret';
  }

  get refreshExpiresIn(): string {
    return process.env.REFRESH_TOKEN_EXPIRES_IN || '7d';
  }
}