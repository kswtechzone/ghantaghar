const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const users = await prisma.user.count();
  const vendors = await prisma.vendor.count();
  const hotels = await prisma.hotel.count();
  const bookings = await prisma.booking.count();
  const userDocuments = await prisma.userDocument.count();

  console.log("Database Stats:");
  console.log({ users, vendors, hotels, bookings, userDocuments });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
