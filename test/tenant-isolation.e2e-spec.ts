import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import * as bcrypt from 'bcryptjs';

describe('Tenant Isolation (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let tenant1Token: string;
  let tenant2Token: string;
  let tenant1Id: string;
  let tenant2Id: string;
  let tenant1SessionId: string;
  let tenant2SessionId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prisma = moduleFixture.get<PrismaService>(PrismaService);

    app.setGlobalPrefix('/api');
    await app.init();

    // Create two tenants with users
    const tenant1 = await prisma.tenant.create({
      data: { name: 'Tenant 1' },
    });
    tenant1Id = tenant1.id;

    const tenant2 = await prisma.tenant.create({
      data: { name: 'Tenant 2' },
    });
    tenant2Id = tenant2.id;

    const passwordHash = await bcrypt.hash('testpass123', 10);

    await prisma.user.create({
      data: {
        email: 'tenant1@example.com',
        passwordHash,
        role: 'TENANT_ADMIN',
        tenantId: tenant1Id,
      },
    });

    await prisma.user.create({
      data: {
        email: 'tenant2@example.com',
        passwordHash,
        role: 'TENANT_ADMIN',
        tenantId: tenant2Id,
      },
    });

    // Create sessions for each tenant
    const session1 = await prisma.wahaSession.create({
      data: {
        externalSessionId: 'test-session-1',
        tenantId: tenant1Id,
        status: 'WORKING',
      },
    });
    tenant1SessionId = session1.id;

    const session2 = await prisma.wahaSession.create({
      data: {
        externalSessionId: 'test-session-2',
        tenantId: tenant2Id,
        status: 'WORKING',
      },
    });
    tenant2SessionId = session2.id;

    // Get tokens for both tenants
    const tenant1Login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'tenant1@example.com',
        password: 'testpass123',
      });
    tenant1Token = tenant1Login.body.accessToken;

    const tenant2Login = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'tenant2@example.com',
        password: 'testpass123',
      });
    tenant2Token = tenant2Login.body.accessToken;
  });

  afterAll(async () => {
    // Clean up
    await prisma.message.deleteMany({});
    await prisma.wahaSession.deleteMany({});
    await prisma.user.deleteMany({});
    await prisma.tenant.deleteMany({});
    await prisma.$disconnect();
    await app.close();
  });

  it('should prevent tenant from accessing other tenant sessions', async () => {
    // Tenant 1 should see their session
    const tenant1Sessions = await request(app.getHttpServer())
      .get('/api/waha/sessions')
      .set('Authorization', `Bearer ${tenant1Token}`)
      .expect(200);

    expect(tenant1Sessions.body.data).toHaveLength(1);
    expect(tenant1Sessions.body.data[0].externalSessionId).toBe('test-session-1');

    // Tenant 2 should see their session
    const tenant2Sessions = await request(app.getHttpServer())
      .get('/api/waha/sessions')
      .set('Authorization', `Bearer ${tenant2Token}`)
      .expect(200);

    expect(tenant2Sessions.body.data).toHaveLength(1);
    expect(tenant2Sessions.body.data[0].externalSessionId).toBe('test-session-2');
  });

  it('should prevent tenant from stopping other tenant sessions', async () => {
    // Tenant 1 should not be able to stop Tenant 2's session
    await request(app.getHttpServer())
      .post(`/api/waha/sessions/${tenant2SessionId}/stop`)
      .set('Authorization', `Bearer ${tenant1Token}`)
      .expect(400); // Should fail with "Session not found"
  });

  it('should isolate messages between tenants', async () => {
    // Create messages for each tenant
    await prisma.message.create({
      data: {
        tenantId: tenant1Id,
        sessionId: tenant1SessionId,
        direction: 'OUT',
        toMsisdn: '+1234567890',
        fromMsisdn: 'test-session-1',
        body: 'Message from Tenant 1',
        status: 'SENT',
      },
    });

    await prisma.message.create({
      data: {
        tenantId: tenant2Id,
        sessionId: tenant2SessionId,
        direction: 'OUT',
        toMsisdn: '+0987654321',
        fromMsisdn: 'test-session-2',
        body: 'Message from Tenant 2',
        status: 'SENT',
      },
    });

    // Tenant 1 should only see their messages
    const tenant1Messages = await request(app.getHttpServer())
      .get('/api/messages')
      .set('Authorization', `Bearer ${tenant1Token}`)
      .expect(200);

    expect(tenant1Messages.body.data).toHaveLength(1);
    expect(tenant1Messages.body.data[0].body).toBe('Message from Tenant 1');

    // Tenant 2 should only see their messages
    const tenant2Messages = await request(app.getHttpServer())
      .get('/api/messages')
      .set('Authorization', `Bearer ${tenant2Token}`)
      .expect(200);

    expect(tenant2Messages.body.data).toHaveLength(1);
    expect(tenant2Messages.body.data[0].body).toBe('Message from Tenant 2');
  });
});