import { IsOptional, IsString, IsEnum, IsInt, Min } from 'class-validator';
import { Transform, Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export enum MessageDirection {
  IN = 'IN',
  OUT = 'OUT',
}

export class MessageFilterDto {
  @ApiProperty({ required: false, example: 1, description: 'Page number' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiProperty({ required: false, example: 20, description: 'Items per page' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  limit?: number = 20;

  @ApiProperty({ required: false, example: '+1234567890', description: 'Filter by phone number' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ enum: MessageDirection, required: false, description: 'Filter by direction' })
  @IsOptional()
  @IsEnum(MessageDirection)
  direction?: MessageDirection;

  @ApiProperty({ required: false, example: 'session_001', description: 'Filter by session ID' })
  @IsOptional()
  @IsString()
  sessionId?: string;
}