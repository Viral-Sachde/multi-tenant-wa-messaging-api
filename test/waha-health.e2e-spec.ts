import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/prisma/prisma.service';
import { HttpService } from '@nestjs/axios';
import { of, throwError } from 'rxjs';
import * as bcrypt from 'bcryptjs';
import { AxiosResponse } from 'axios';

describe('WAHA Health (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let httpService: HttpService;
  let userToken: string;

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

    const passwordHash = await bcrypt.hash('testpass123', 10);
    await prisma.user.create({
      data: {
        email: 'test@example.com',
        passwordHash,
        role: 'TENANT_ADMIN',
        tenantId: tenant.id,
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
    await prisma.user.deleteMany({});
    await prisma.tenant.deleteMany({});
    await prisma.$disconnect();
    await app.close();
  });

  it('should return health status when WAHA is accessible', async () => {
    // Mock successful WAHA response with proper AxiosResponse structure
    const mockResponse: AxiosResponse = {
      data: [],
      status: 200,
      statusText: 'OK',
      headers: {},
      config: {
        headers: {} as any,
      } as any,
    };

    jest.spyOn(httpService, 'get').mockImplementation(() => of(mockResponse));

    const response = await request(app.getHttpServer())
      .get('/api/integrations/waha/health')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(200);

    expect(response.body).toMatchObject({
      connected: true,
      message: 'WAHA API is accessible',
      baseUrl: expect.any(String),
      timestamp: expect.any(String),
    });
  });

  it('should return error status when WAHA is not accessible', async () => {
    // Mock failed WAHA response using throwError
    jest.spyOn(httpService, 'get').mockImplementation(() => 
      throwError(() => new Error('Connection refused'))
    );

    await request(app.getHttpServer())
      .get('/api/integrations/waha/health')
      .set('Authorization', `Bearer ${userToken}`)
      .expect(500);
  });

  it('should require authentication', () => {
    return request(app.getHttpServer())
      .get('/api/integrations/waha/health')
      .expect(401);
  });
});