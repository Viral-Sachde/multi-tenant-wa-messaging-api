import { Injectable } from '@nestjs/common';

@Injectable()
export class WahaConfig {
  get baseUrl(): string {
    return process.env.WAHA_BASE_URL || 'http://localhost:3001';
  }

  get apiKey(): string {
    return process.env.WAHA_API_KEY || '';
  }

  get webhookSecret(): string {
    return process.env.WAHA_WEBHOOK_SECRET || '';
  }
}