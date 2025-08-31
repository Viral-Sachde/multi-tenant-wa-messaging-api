"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const client_1 = require("@prisma/client");
const bcrypt = require("bcryptjs");
const prisma = new client_1.PrismaClient();
async function main() {
    console.log('Seeding database...');
    const tenant = await prisma.tenant.upsert({
        where: { id: 'demo-tenant' },
        update: {},
        create: {
            id: 'demo-tenant',
            name: 'Demo Company',
        },
    });
    console.log('Created tenant:', tenant);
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
//# sourceMappingURL=seed.js.map