import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const bookings = await prisma.booking.findMany({
    take: 5,
    include: { room: true },
    where: { status: { in: ["PENDING", "ACCEPTED", "CONFIRMED"] } }
  });

  console.log("Recent Bookings:");
  bookings.forEach(b => {
    console.log(`Room: ${b.room.title} (ID: ${b.roomId}) - Qty: ${b.room.quantity}`);
    console.log(`Start: ${b.startTime}`);
    console.log(`Duration: ${b.durationType}`);
    console.log("---");
  });

  if (bookings.length === 0) {
    console.log("No active bookings found to test conflicts.");
  }
}

main().catch(console.error).finally(() => prisma.$disconnect());
