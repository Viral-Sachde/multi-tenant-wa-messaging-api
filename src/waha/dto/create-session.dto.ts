import { IsString, IsOptional, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum WahaEngine {
  WEBJS = 'WEBJS',
  NOWEB = 'NOWEB',
}

export class CreateSessionDto {
  @ApiProperty({
    example: 'session_001',
    description: 'Unique session identifier',
  })
  @IsString()
  name: string;

  @ApiProperty({
    enum: WahaEngine,
    example: WahaEngine.WEBJS,
    description: 'WhatsApp engine type',
    required: false,
  })
  @IsOptional()
  @IsEnum(WahaEngine)
  engine?: WahaEngine = WahaEngine.WEBJS;

  @ApiProperty({
    example: 'http://localhost:3000/webhooks/waha',
    description: 'Webhook URL for receiving messages',
    required: false,
  })
  @IsOptional()
  @IsString()
  webhook?: string;
}