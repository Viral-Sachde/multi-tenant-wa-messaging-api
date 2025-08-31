import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { MessagesService } from './messages.service';
import { MessagesController } from './messages.controller';
import { WahaConfig } from '../config/waha.config';

@Module({
  imports: [HttpModule],
  controllers: [MessagesController],
  providers: [MessagesService, WahaConfig],
  exports: [MessagesService],
})
export class MessagesModule {}