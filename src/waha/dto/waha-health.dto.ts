import { ApiProperty } from '@nestjs/swagger';

export class WahaHealthDto {
  @ApiProperty({ example: true })
  connected: boolean;

  @ApiProperty({ example: 'WAHA API is accessible' })
  message: string;

  @ApiProperty({ example: 'http://localhost:3001' })
  baseUrl: string;

  @ApiProperty({ example: '2025-08-30T10:00:00.000Z' })
  timestamp: string;
}