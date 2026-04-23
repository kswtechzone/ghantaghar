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
    console.error("Bookings API Error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}

function findSuggestedTimes(activeBookings: any[], reqStartTime: Date, durationHours: number, roomQuantity: number) {
  const suggestions: Date[] = [];
  let currentTestTime = new Date(reqStartTime);
  
  // Round to nearest 15 minutes
  currentTestTime.setMinutes(Math.ceil(currentTestTime.getMinutes() / 15) * 15);
  currentTestTime.setSeconds(0);
  currentTestTime.setMilliseconds(0);

  const maxSearchTime = new Date(reqStartTime.getTime() + 48 * 60 * 60 * 1000); // 48 hours ahead

  while (suggestions.length < 3 && currentTestTime < maxSearchTime) {
    const testEndTime = new Date(currentTestTime.getTime() + durationHours * 60 * 60 * 1000);
    
    const overlaps = activeBookings.filter(b => {
      const bStart = new Date(b.startTime);
      const bDur = parseInt(b.durationType.replace("hr", "")) || 24;
      const bEnd = new Date(bStart.getTime() + bDur * 60 * 60 * 1000);
      return (currentTestTime < bEnd && testEndTime > bStart);
    });

    if (overlaps.length < roomQuantity) {
      if (currentTestTime.getTime() > reqStartTime.getTime()) {
          suggestions.push(new Date(currentTestTime));
          currentTestTime = new Date(currentTestTime.getTime() + Math.max(1, durationHours) * 60 * 60 * 1000);
          continue;
      }
    }
    
    currentTestTime = new Date(currentTestTime.getTime() + 30 * 60 * 1000);
  }
  
  return suggestions;
}

export async function POST(req: Request) {
  try {
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    const { 
      roomId, 
      startTime, 
      durationType, 
      numAdults, 
      numChildren, 
      purposeId,
      attachedDocument
    } = await req.json();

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

    // Availability Check
    const reqStartTime = new Date(startTime);
    const durationHours = parseInt(durationType.replace("hr", "")) || 24;
    const reqEndTime = new Date(reqStartTime.getTime() + durationHours * 60 * 60 * 1000);

    const activeBookings = await prisma.booking.findMany({
      where: {
        roomId,
        status: { in: ["PENDING", "ACCEPTED", "CONFIRMED", "CHECKED_IN", "CANCEL_REQUESTED"] }
      }
    });

    const overlaps = activeBookings.filter(b => {
      const bStart = new Date(b.startTime);
      const bDur = parseInt(b.durationType.replace("hr", "")) || 24;
      const bEnd = new Date(bStart.getTime() + bDur * 60 * 60 * 1000);
      return (reqStartTime < bEnd && reqEndTime > bStart);
    });

    if (overlaps.length >= room.quantity) {
      const suggestions = findSuggestedTimes(activeBookings, reqStartTime, durationHours, room.quantity);
      return NextResponse.json({ 
        error: "Conflict", 
        message: room.stayType === "SHORT" 
          ? "This room type is fully booked for the selected time slot." 
          : "All rooms of this type are already booked for the selected time slot." ,
        suggestions
      }, { status: 409 });
    }

    // Determine applicable pricing
    const bookingDate = new Date(startTime);
    const dateStr = bookingDate.toISOString().split('T')[0];
    const dayOfWeek = bookingDate.getDay();

    let activePricing = room.dynamicPricing.find(p => p.type === "DATE" && p.date === dateStr);
    if (!activePricing) {
      activePricing = room.dynamicPricing.find(p => p.type === "DAY" && p.dayOfWeek === dayOfWeek);
    }
    const pricing = activePricing || room.pricing;

    let totalPrice = 0;
    const hoursCount = parseInt(durationType.replace("hr", "")) || 24;

    if (room.stayType === "LONG") {
      if (hoursCount < 24) {
        return NextResponse.json({ 
          error: "Invalid Duration", 
          message: "Long Stay rooms require a minimum booking of 24 hours." 
        }, { status: 400 });
      }
      const dayMultiplier = hoursCount / 24;
      totalPrice = dayMultiplier * (pricing.price24hr ?? 0);
    } else {
      if (durationType === "3hr") {
        totalPrice = pricing.price3hr ?? 0;
      } else if (durationType === "6hr") {
        totalPrice = pricing.price6hr ?? 0;
      } else if (durationType === "12hr") {
        totalPrice = pricing.price12hr ?? 0;
      } else if (hoursCount >= 24) {
        const dayMultiplier = hoursCount / 24;
        totalPrice = dayMultiplier * (pricing.price24hr ?? 0);
      } else {
        return NextResponse.json({ error: "Invalid duration type for Short Stay room" }, { status: 400 });
      }
    }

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
        attachedDocument,
        status: "PENDING"
      }
    });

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
    console.error("Bookings API Error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
