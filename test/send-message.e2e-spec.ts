import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import * as bcrypt from 'bcryptjs';
import { AxiosResponse } from 'axios';

describe('Send Message (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let httpService: HttpService;
  let userToken: string;
  let tenantId: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    prisma = moduleFixture.get<PrismaService>(PrismaService);
    httpService = moduleFixture.get<HttpService>(HttpService);

    app.setGlobalPrefix('/api');
    await app.init();

    // Create test tenant and user
    const tenant = await prisma.tenant.create({
      data: { name: 'Test Company' },
    });
    tenantId = tenant.id;

    const passwordHash = await bcrypt.hash('testpass123', 10);
    await prisma.user.create({
      data: {
        email: 'test@example.com',
        passwordHash,
        role: 'TENANT_ADMIN',
        tenantId,
      },
    });

    // Create active session
    await prisma.wahaSession.create({
      data: {
        externalSessionId: 'test-session',
        tenantId,
        status: 'WORKING',
      },
    });

    // Get user token
    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'test@example.com',
        password: 'testpass123',
      });
    userToken = loginRes.body.accessToken;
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

  it('should send message successfully with active session', async () => {
    // Mock successful WAHA response with proper AxiosResponse structure
    const mockResponse: AxiosResponse = {
      data: {
        id: 'waha_msg_123',
        status: 'sent',
      },
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {
        headers: {} as any,
      } as any,
    };

    jest.spyOn(httpService, 'post').mockImplementation(() => of(mockResponse));

    const response = await request(app.getHttpServer())
      .post('/api/messages/send')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        to: '+1234567890',
        text: 'Hello, this is a test message!',
      })
      .expect(201);

    expect(response.body).toMatchObject({
      direction: 'OUT',
      to: '+1234567890',
      body: 'Hello, this is a test message!',
      status: 'SENT',
    });

    // Verify message was stored in database
    const storedMessage = await prisma.message.findFirst({
      where: { tenantId },
    });

    expect(storedMessage).toBeTruthy();
    expect(storedMessage.body).toBe('Hello, this is a test message!');
    expect(storedMessage.direction).toBe('OUT');
  });

  it('should fail when no active session exists', async () => {
    // Stop all sessions
    await prisma.wahaSession.updateMany({
      where: { tenantId },
      data: { status: 'STOPPED' },
    });

    await request(app.getHttpServer())
      .post('/api/messages/send')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        to: '+1234567890',
        text: 'This should fail',
      })
      .expect(400);
  });

  it('should fail with WAHA API error', async () => {
    // Restore working session
    await prisma.wahaSession.updateMany({
      where: { tenantId },
      data: { status: 'WORKING' },
    });

    // Mock failed WAHA response using throwError
    jest.spyOn(httpService, 'post').mockImplementation(() => 
      throwError(() => new Error('WAHA API error'))
    );

    await request(app.getHttpServer())
      .post('/api/messages/send')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        to: '+1234567890',
        text: 'This should fail',
      })
      .expect(400);
  });

  it('should require authentication', () => {
    return request(app.getHttpServer())
      .post('/api/messages/send')
      .send({
        to: '+1234567890',
        text: 'Unauthorized message',
      })
      .expect(401);
  });

  it('should validate phone number format', () => {
    return request(app.getHttpServer())
      .post('/api/messages/send')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        to: 'invalid-phone',
        text: 'Test message',
      })
      .expect(400);
  });
});