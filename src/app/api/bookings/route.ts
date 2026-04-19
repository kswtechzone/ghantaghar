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
    const { roomId, startTime, durationType, numAdults, numChildren, purposeId } = await req.json(); // durationType: 3hr, 6hr, 12hr, 24hr
    const room = await prisma.room.findUnique({
      where: { id: roomId },
      include: { 
        pricing: true,
        dynamicPricing: true,
        hotel: { include: { vendor: true } }
      }
    });

    if (!room || !room.pricing) {
      return NextResponse.json({ error: "Room or pricing not found" }, { status: 404 });
    }

    // Determine applicable pricing
    const bookingDate = new Date(startTime);
    const dateStr = bookingDate.toISOString().split('T')[0];
    const dayOfWeek = bookingDate.getDay();

    // 1. Check for specific date rule
    let activePricing = room.dynamicPricing.find(p => p.type === "DATE" && p.date === dateStr);
    
    // 2. If no date rule, check for day of week rule
    if (!activePricing) {
      activePricing = room.dynamicPricing.find(p => p.type === "DAY" && p.dayOfWeek === dayOfWeek);
    }

    // 3. Fallback to base pricing
    const pricing = activePricing || room.pricing;

    // Calculate total price based on duration
    let totalPrice = 0;
    const hoursCount = parseInt(durationType);
    
    if (durationType === "3hr") {
      totalPrice = pricing.price3hr ?? 0;
    } else if (durationType === "6hr") {
      totalPrice = pricing.price6hr ?? 0;
    } else if (durationType === "12hr") {
      totalPrice = pricing.price12hr ?? 0;
    } else if (hoursCount >= 24) {
      // Multi-day calculation: (hours / 24) * price24hr
      const dayMultiplier = hoursCount / 24;
      totalPrice = dayMultiplier * (pricing.price24hr ?? 0);
    } else {
      return NextResponse.json({ error: "Invalid duration type" }, { status: 400 });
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
        numAdults: Number(numAdults) || 1,
        numChildren: Number(numChildren) || 0,
        purposeId,
        status: "PENDING"
      }
    });


    // Notify the vendor
    if (room.hotel && room.hotel.vendor) {
      await prisma.notification.create({
        data: {
          userId: room.hotel.vendor.userId,
          title: "New Incoming Booking",
          message: `Someone just requested to book ${room.title} for ${durationType}.`,
          link: "/dashboard/vendor?tab=BOOKINGS"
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
