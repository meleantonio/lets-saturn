import { PrismaClient } from '@prisma/client';
import { ensureSeeded } from './auto-seed';

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  isSeeded: boolean | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

/**
 * Get the Prisma client with auto-seeding enabled.
 * This ensures demo data is available in production environments.
 */
export async function getSeededPrisma(): Promise<PrismaClient> {
  if (!globalForPrisma.isSeeded) {
    await ensureSeeded(prisma);
    globalForPrisma.isSeeded = true;
  }
  return prisma;
}

export default prisma;
