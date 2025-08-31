"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const swagger_1 = require("@nestjs/swagger");
const common_1 = require("@nestjs/common");
const helmet_1 = require("helmet");
const cors = require("cors");
const dotenv = require("dotenv");
dotenv.config();
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    const logger = new common_1.Logger('Bootstrap');
    app.use((0, helmet_1.default)());
    app.use(cors({
        origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
        methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
        allowedHeaders: ['Content-Type', 'Authorization'],
        credentials: true,
    }));
    const apiPrefix = process.env.API_PREFIX || '/api';
    app.setGlobalPrefix(apiPrefix);
    const config = new swagger_1.DocumentBuilder()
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
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup(`${apiPrefix}/docs`, app, document, {
        swaggerOptions: {
            persistAuthorization: true,
        },
    });
    const port = process.env.PORT || 3000;
    await app.listen(port);
    logger.log(`🚀 Application is running on: http://localhost:${port}${apiPrefix}`);
    logger.log(`📚 API Documentation available at: http://localhost:${port}${apiPrefix}/docs`);
}
bootstrap().catch(err => {
    console.error('Failed to start application:', err);
    process.exit(1);
});
//# sourceMappingURL=main.js.map