import { Module } from '@nestjs/common';
import { IntegrationsController } from './integrations.controller';
import { WahaModule } from '../waha/waha.module';

@Module({
  imports: [WahaModule],
  controllers: [IntegrationsController],
})
export class IntegrationsModule {}