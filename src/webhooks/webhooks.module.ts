import { Module } from '@nestjs/common';
import { WebhooksService } from './webhooks.service';
import { WebhooksController } from './webhooks.controller';
import { MessagesModule } from '../messages/messages.module';
import { WahaConfig } from '../config/waha.config';

@Module({
  imports: [MessagesModule],
  controllers: [WebhooksController],
  providers: [WebhooksService, WahaConfig],
  exports: [WebhooksService],
})
export class WebhooksModule {}