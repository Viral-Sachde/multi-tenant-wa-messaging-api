import { ApiProperty } from '@nestjs/swagger';

export class WahaWebhookDto {
  @ApiProperty({ example: 'message' })
  event: string;

  @ApiProperty({ example: 'session_001' })
  session: string;

  @ApiProperty({ example: 'me' })
  me: string;

  @ApiProperty({
    example: {
      id: 'msg_123',
      timestamp: 1693123456,
      from: '1234567890@c.us',
      to: 'session_001@c.us',
      body: 'Hello from WhatsApp!',
      hasMedia: false,
    },
  })
  payload: any;
}