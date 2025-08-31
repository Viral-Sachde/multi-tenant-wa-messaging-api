import { IsString, IsPhoneNumber, IsOptional } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SendMessageDto {
  @ApiProperty({
    example: '+1234567890',
    description: 'Recipient phone number in international format',
  })
  @IsString()
  @IsPhoneNumber()
  to: string;

  @ApiProperty({
    example: 'Hello! This is a test message.',
    description: 'Message text content',
  })
  @IsString()
  text: string;

  @ApiProperty({
    example: 'session_001',
    description: 'Session ID to send from (optional - uses first available)',
    required: false,
  })
  @IsOptional()
  @IsString()
  sessionId?: string;
}