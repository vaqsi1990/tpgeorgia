import "dotenv/config";
import { PrismaNeon } from "@prisma/adapter-neon";
import { buildAdjaraForestHorsebackTourInput } from "../data/tours/adjara-forest-horseback";
import { PrismaClient } from "../lib/generated/prisma/client";
import { createTour, getTourById, updateTour } from "../lib/catalog-db";

const connectionString =
  process.env.DIRECT_DATABASE_URL ?? process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL or DIRECT_DATABASE_URL is required.");
}

const prisma = new PrismaClient({
  adapter: new PrismaNeon({ connectionString }),
});

async function main() {
  const input = buildAdjaraForestHorsebackTourInput();
  const existing = await getTourById(input.id);

  if (existing) {
    await updateTour(input.id, input);
    console.log(`Updated tour "${input.id}".`);
    return;
  }

  await createTour(input);
  console.log(`Created tour "${input.id}".`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
