import { PrismaClient } from "@prisma/client";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import Database from "better-sqlite3";
import bcrypt from "bcrypt";

const dbPath = process.env.DATABASE_URL?.startsWith("file:") 
  ? process.env.DATABASE_URL.slice(5) 
  : "./dev.db";

const adapter = new PrismaBetterSqlite3({ url: dbPath });
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash("admin123", 10);
  
  const admin = await prisma.user.upsert({
    where: { email: "admin@hourlyplace.com" },
    update: {
      role: "ADMIN"
    },
    create: {
      name: "Super Admin",
      email: "admin@hourlyplace.com",
      passwordHash: passwordHash,
      role: "ADMIN"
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
