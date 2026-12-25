import { assertLocalDatabase, loadLocalEnvironment } from '@myblog/utils/env';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

loadLocalEnvironment();
const databaseUrl = assertLocalDatabase();
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: databaseUrl }) });

try {
  await prisma.post.upsert({
    where: { slug: 'local-development-draft' },
    update: {},
    create: { slug: 'local-development-draft', title: 'Local development draft', content: 'Development seed data.' },
  });
} finally {
  await prisma.$disconnect();
}
