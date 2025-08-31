import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { WahaService } from './waha.service';
import { WahaController } from './waha.controller';
import { WahaConfig } from '../config/waha.config';

@Module({
  imports: [HttpModule],
  controllers: [WahaController],
  providers: [WahaService, WahaConfig],
  exports: [WahaService],
})
export class WahaModule {}