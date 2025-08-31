import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { Logger } from '@nestjs/common';
import helmet from 'helmet';  // Default import
import * as cors from 'cors';
import * as dotenv from 'dotenv';
dotenv.config();   // ✅ Load .env before anything else



import { AppModule } from './app.module';



async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const logger = new Logger('Bootstrap');

  // Security middleware
  app.use(helmet());
  
  // CORS configuration
  app.use(cors({
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }));

  // Global prefix
  const apiPrefix = process.env.API_PREFIX || '/api';
  app.setGlobalPrefix(apiPrefix);

  // Swagger documentation
  const config = new DocumentBuilder()
    .setTitle('Multi-Tenant WhatsApp Messaging API')
    .setDescription('A production-ready multi-tenant messaging microservice that wraps WAHA (WhatsApp HTTP API) with secure REST API and role-based access control.')
    .setVersion(process.env.API_VERSION || '1.0')
    .addBearerAuth()
    .addTag('Authentication', 'Login and token management')
    .addTag('Tenants', 'Tenant management (Platform Admin only)')
    .addTag('Users', 'User management within tenants')
    .addTag('WAHA Sessions', 'WhatsApp session management')
    .addTag('Messages', 'Send and retrieve messages')
    .addTag('Webhooks', 'Inbound webhook processing')
    .addTag('Integrations', 'Health checks and integration status')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  // Start server
  const port = process.env.PORT || 3000;
  await app.listen(port);

  logger.log(`🚀 Application is running on: http://localhost:${port}${apiPrefix}`);
  logger.log(`📚 API Documentation available at: http://localhost:${port}${apiPrefix}/docs`);
}

bootstrap().catch(err => {
  console.error('Failed to start application:', err);
  process.exit(1);
});