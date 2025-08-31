// config/config.module.ts
import { Global, Module } from '@nestjs/common';
import { JwtConfig } from './jwt.config';

@Global() // Makes this module available globally
@Module({
  providers: [JwtConfig],
  exports: [JwtConfig],
})
export class ConfigModule {}