import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);
  
  const admin = await prisma.user.upsert({
    where: { email: "admin@hourlyplace.com" },
    update: {
      role: "ADMIN",
      phone: "0000000000" // Ensure existing admin has a phone number
    },
    create: {
      name: "Super Admin",
      email: "admin@hourlyplace.com",
      passwordHash: passwordHash,
      role: "ADMIN",
      phone: "0000000000"
    }
  });

  console.log("Admin account created/updated!", admin);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
