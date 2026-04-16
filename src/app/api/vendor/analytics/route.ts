import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireAuth(["VENDOR"]);

    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });

    const totalHotels = await prisma.hotel.count({
      where: { vendorId: vendor.id }
    });

    const totalRooms = await prisma.room.count({
      where: { hotel: { vendorId: vendor.id } }
    });

    const blogsCount = await prisma.blog.count({
      where: { vendorId: vendor.id }
    });

    const bookings = await prisma.booking.findMany({
      where: { room: { hotel: { vendorId: vendor.id } } }
    });

    let totalEarnings = 0;
    let pendingCount = 0;
    let acceptedCount = 0;
    let unfulfilledCount = 0;

    for (const b of bookings) {
      if (b.status === "PENDING") {
        pendingCount++;
      } else if (b.status === "ACCEPTED") {
         acceptedCount++;
         totalEarnings += b.totalPrice;
      } else if (b.status === "COMPLETED") {
         totalEarnings += b.totalPrice;
      } else if (b.status === "REJECTED" || b.status === "CANCELLED") {
         unfulfilledCount++;
      }
    }

    return NextResponse.json({
      totalHotels,
      totalRooms,
      totalBookings: bookings.length,
      pendingBookings: pendingCount,
      acceptedBookings: acceptedCount,
      unfulfilledBookings: unfulfilledCount,
      totalEarnings,
      blogsCount
    });

  } catch (error: any) {
    console.error("Vendor analytics error:", error);
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
