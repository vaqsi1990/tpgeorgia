import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@/lib/generated/prisma/client";

const globalForPrisma = global as unknown as {
  prisma?: PrismaClient;
};

function createPrismaClient() {
  const adapter = new PrismaNeon({
    connectionString: process.env.DATABASE_URL!,
  });

  return new PrismaClient({
    adapter,
    log: process.env.PRISMA_LOG_QUERIES === "true" ? ["query"] : [],
  });
}

function getPrismaClient(): PrismaClient {
  const existing = globalForPrisma.prisma;
  const hasLatestDelegates =
    existing !== undefined &&
    typeof (existing as unknown as Record<string, unknown>).destinationSuggestion !==
      "undefined";

  if (hasLatestDelegates) {
    return existing;
  }

  if (existing) {
    void existing.$disconnect().catch(() => {});
  }

  return createPrismaClient();
}

export const prisma = getPrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
