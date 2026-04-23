import { PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";

const prisma = new PrismaClient();

async function main() {
  const email = process.argv[2] || "admin@hourlyplace.com";
  const password = process.argv[3] || "admin1234";
  const role = process.argv[4] || "SUPER_ADMIN";

  const passwordHash = await bcrypt.hash(password, 10);
  
  const admin = await prisma.user.upsert({
    where: { email: email },
    update: {
      passwordHash: passwordHash,
      role: role,
    },
    create: {
      name: "Super Admin",
      email: email,
      passwordHash: passwordHash,
      role: role,
      phone: "0000000000",
      phoneCode: "+977"
    }
  });

  console.log(`User ${email} has been updated with role ${role} and password reset successfully!`);
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
