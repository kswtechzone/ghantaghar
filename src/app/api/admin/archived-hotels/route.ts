import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    await requireAuth(["ADMIN"]);

    // Fetch all suspended/archived hotels with full data
    const hotels = await prisma.hotel.findMany({
      where: { status: "SUSPENDED" },
      include: {
        vendor: {
          include: {
            user: { select: { name: true, email: true } }
          }
        },
        rooms: {
          include: { pricing: true, images: true }
        },
        reviews: {
          include: { user: { select: { name: true } } }
        },
        images: true,
        hotelAmenities: true,
        stayPurposes: true
      },
      orderBy: { createdAt: "desc" }
    });

    // Also fetch bookings for each hotel's rooms
    const hotelIds = hotels.map(h => h.id);
    const bookings = await prisma.booking.findMany({
      where: {
        room: {
          hotelId: { in: hotelIds }
        }
      },
      include: {
        room: true,
        user: { select: { name: true, email: true } }
      },
      orderBy: { createdAt: "desc" }
    });

    // Group bookings by hotelId
    const bookingsByHotel: Record<string, any[]> = {};
    for (const b of bookings) {
      const hId = b.room.hotelId;
      if (!bookingsByHotel[hId]) bookingsByHotel[hId] = [];
      bookingsByHotel[hId].push(b);
    }

    // Attach bookings to each hotel
    const hotelsWithBookings = hotels.map(h => ({
      ...h,
      bookings: bookingsByHotel[h.id] || []
    }));

    return NextResponse.json(hotelsWithBookings);
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
