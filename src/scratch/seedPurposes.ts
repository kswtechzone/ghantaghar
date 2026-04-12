import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const purposes = [
    "Couple Friendly",
    "Family Stay",
    "Business Trip",
    "Solo Traveler",
    "Group Hangout"
  ];

  console.log("Seeding stay purposes...");

  for (const name of purposes) {
    await prisma.stayPurpose.upsert({
      where: { name },
      update: {},
      create: { name }
    });
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
