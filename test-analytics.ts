import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();

async function main() {
  try {
    const [
      allUsers,
      activeVendorsCount,
      hotels,
      bookings,
      recentBookings,
      recentVendors,
      pendingVerificationsCount,
      deletionRequestsCount
    ] = await Promise.all([
      prisma.user.findMany({ select: { role: true } }),
      prisma.vendor.count({ where: { isArchived: false } }),
      prisma.hotel.findMany({ select: { status: true } }),
      prisma.booking.findMany({
        select: { status: true, totalPrice: true, paymentStatus: true }
      }),
      prisma.booking.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { 
          user: { select: { name: true } },
          room: { include: { hotel: { select: { name: true } } } }
        }
      }),
      prisma.vendor.findMany({
        take: 5,
        orderBy: { createdAt: "desc" },
        include: { user: { select: { name: true, email: true } } }
      }),
      prisma.userDocument.count({ where: { verificationStatus: "PENDING" } }),
      prisma.vendor.count({ where: { deletionRequest: true, isArchived: false } })
    ]);
    console.log(JSON.stringify({ 
      users: allUsers.length, 
      activeVendorsCount, 
      recentBookings: recentBookings.length 
    }, null, 2));
  } catch(e) {
    console.error("ERROR", e);
  } finally {
    await prisma.$disconnect();
  }
}
main();
