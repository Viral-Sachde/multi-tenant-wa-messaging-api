import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create demo tenant
  const tenant = await prisma.tenant.upsert({
    where: { id: 'demo-tenant' },
    update: {},
    create: {
      id: 'demo-tenant',
      name: 'Demo Company',
    },
  });

  console.log('Created tenant:', tenant);

  // Create tenant admin user
  const passwordHash = await bcrypt.hash('password123', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: {
      email: 'admin@demo.com',
      passwordHash,
      role: 'TENANT_ADMIN',
      tenantId: tenant.id,
    },
  });

  console.log('Created user:', { ...user, passwordHash: '[REDACTED]' });

  // Create placeholder WAHA session
  const session = await prisma.wahaSession.upsert({
    where: {
      tenantId_externalSessionId: {
        tenantId: tenant.id,
        externalSessionId: 'demo-session',
      },
    },
    update: {},
    create: {
      externalSessionId: 'demo-session',
      tenantId: tenant.id,
      status: 'STOPPED',
      meta: {
        engine: 'WEBJS',
        webhook: null,
      },
    },
  });

  console.log('Created WAHA session:', session);

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });