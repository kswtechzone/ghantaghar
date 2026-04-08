import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);

    const bookings = await prisma.booking.findMany({
      where: { userId: session.userId },
      include: {
        room: {
          include: { hotel: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json(bookings);
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await requireAuth(["USER"]);
    const { roomId, startTime, durationType } = await req.json(); // durationType: 3hr, 6hr, 12hr, 24hr

    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { 
        pricing: true,
        hotel: { include: { vendor: true } }
      }
    });

    if (!room || !room.pricing) {
      return NextResponse.json({ error: "Room or pricing not found" }, { status: 404 });
    }

    // Calculate total price based on duration
    let totalPrice = 0;
    switch(durationType) {
      case "3hr": totalPrice = room.pricing.price3hr; break;
      case "6hr": totalPrice = room.pricing.price6hr; break;
      case "12hr": totalPrice = room.pricing.price12hr; break;
      case "24hr": totalPrice = room.pricing.price24hr; break;
      default: return NextResponse.json({ error: "Invalid duration type" }, { status: 400 });
    }

    // Generate custom booking ID: YYYYMM + 4-digit sequence
    const now = new Date();
    const prefix = `${now.getFullYear()}${(now.getMonth() + 1).toString().padStart(2, '0')}`;
    
    const latestBooking = await prisma.booking.findFirst({
      where: { id: { startsWith: prefix } },
      orderBy: { id: 'desc' }
    });

    let seq = 1;
    if (latestBooking) {
      const latestSeq = parseInt(latestBooking.id.substring(prefix.length), 10);
      if (!isNaN(latestSeq)) {
        seq = latestSeq + 1;
      }
    }
    const formattedBookingId = `${prefix}${seq.toString().padStart(4, '0')}`;

    const booking = await prisma.booking.create({
      data: {
        id: formattedBookingId,
        userId: session.userId,
        roomId: room.id,
        startTime: new Date(startTime),
        durationType,
        totalPrice,
        status: "PENDING"
      }
    });

    // Notify the vendor
    if (room.hotel && room.hotel.vendor) {
      await prisma.notification.create({
        data: {
          userId: room.hotel.vendor.userId,
          title: "New Incoming Booking",
          message: `Someone just requested to book ${room.title} for ${durationType}.`
        }
      });
    }

    return NextResponse.json(booking, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
