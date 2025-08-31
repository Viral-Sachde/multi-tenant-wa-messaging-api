import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

describe('RBAC (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tenantAdminToken: string;
  let agentToken: string;
  let auditorToken: string;
  let tenantId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prisma = moduleFixture.get<PrismaService>(PrismaService);

    app.setGlobalPrefix('/api');
    await app.init();

    // Create tenant
    const tenant = await prisma.tenant.create({
      data: { name: 'Test Company' },
    });
    tenantId = tenant.id;

    const passwordHash = await bcrypt.hash('testpass123', 10);

    // Create users with different roles
    await prisma.user.create({
      data: {
        email: 'admin@test.com',
        passwordHash,
        role: 'TENANT_ADMIN',
        tenantId,
      },
    });

    await prisma.user.create({
      data: {
        email: 'agent@test.com',
        passwordHash,
        role: 'AGENT',
        tenantId,
      },
    });

    await prisma.user.create({
      data: {
        email: 'auditor@test.com',
        passwordHash,
        role: 'AUDITOR',
        tenantId,
      },
    });

    // Get tokens for different roles
    const adminLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@test.com',
        password: 'testpass123',
      });
    tenantAdminToken = adminLogin.body.accessToken;

    const agentLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'agent@test.com',
        password: 'testpass123',
      });
    agentToken = agentLogin.body.accessToken;

    const auditorLogin = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'auditor@test.com',
        password: 'testpass123',
      });
    auditorToken = auditorLogin.body.accessToken;
  });

  afterAll(async () => {
    // Clean up
    await prisma.user.deleteMany({});
    await prisma.tenant.deleteMany({});
    await prisma.$disconnect();
    await app.close();
  });

  describe('User creation permissions', () => {
    it('should allow TENANT_ADMIN to create users', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${tenantAdminToken}`)
        .send({
          email: 'newuser@test.com',
          password: 'password123',
          role: 'MANAGER',
        })
        .expect(201);
    });

    it('should deny AGENT from creating users', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          email: 'newuser2@test.com',
          password: 'password123',
          role: 'AGENT',
        })
        .expect(403);
    });

    it('should deny AUDITOR from creating users', () => {
      return request(app.getHttpServer())
        .post('/api/users')
        .set('Authorization', `Bearer ${auditorToken}`)
        .send({
          email: 'newuser3@test.com',
          password: 'password123',
          role: 'AGENT',
        })
        .expect(403);
    });
  });

  describe('Session management permissions', () => {
    it('should allow TENANT_ADMIN to create sessions', () => {
      return request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${tenantAdminToken}`)
        .send({
          name: 'admin-session',
          engine: 'WEBJS',
        })
        .expect(201);
    });

    it('should deny AGENT from creating sessions', () => {
      return request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${agentToken}`)
        .send({
          name: 'agent-session',
          engine: 'WEBJS',
        })
        .expect(403);
    });

    it('should deny AUDITOR from creating sessions', () => {
      return request(app.getHttpServer())
        .post('/api/waha/sessions')
        .set('Authorization', `Bearer ${auditorToken}`)
        .send({
          name: 'auditor-session',
          engine: 'WEBJS',
        })
        .expect(403);
    });
  });

  describe('Read permissions', () => {
    it('should allow all roles to view sessions', async () => {
      await request(app.getHttpServer())
        .get('/api/waha/sessions')
        .set('Authorization', `Bearer ${tenantAdminToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/waha/sessions')
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/waha/sessions')
        .set('Authorization', `Bearer ${auditorToken}`)
        .expect(200);
    });

    it('should allow all roles to view messages', async () => {
      await request(app.getHttpServer())
        .get('/api/messages')
        .set('Authorization', `Bearer ${tenantAdminToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/messages')
        .set('Authorization', `Bearer ${agentToken}`)
        .expect(200);

      await request(app.getHttpServer())
        .get('/api/messages')
        .set('Authorization', `Bearer ${auditorToken}`)
        .expect(200);
    });
  });
});