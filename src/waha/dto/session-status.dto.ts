import { ApiProperty } from '@nestjs/swagger';

export class SessionStatusDto {
  @ApiProperty({ example: 'session_001' })
  name: string;

  @ApiProperty({ example: 'WORKING' })
  status: string;

  @ApiProperty({ example: 'WEBJS' })
  engine: string;

  @ApiProperty({ example: null, required: false })
  webhook?: string;

  @ApiProperty({ example: '2025-08-30T10:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2025-08-30T10:00:00.000Z' })
  updatedAt: string;
}