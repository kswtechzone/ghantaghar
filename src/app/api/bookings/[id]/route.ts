import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth(["USER"]);
    const resolvedParams = await params;
    
    const booking = await prisma.booking.findUnique({
      where: { id: resolvedParams.id },
      include: {
        room: {
          include: {
            hotel: true
          }
        }
      }
    });

    if (!booking) {
      return NextResponse.json({ error: "Booking not found" }, { status: 404 });
    }

    if (booking.userId !== session.userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Only allow cancellation if pending or accepted
    if (booking.status !== "PENDING" && booking.status !== "ACCEPTED") {
      return NextResponse.json({ error: `Cannot cancel booking with status: ${booking.status}` }, { status: 400 });
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: resolvedParams.id },
      data: { status: "CANCEL_REQUESTED" }
    });

    // Notify the vendor
    const vendorId = booking.room.hotel.vendorId;
    const vendor = await prisma.vendor.findUnique({
      where: { id: vendorId }
    });

    if (vendor) {
      await prisma.notification.create({
        data: {
          userId: vendor.userId,
          title: "Cancellation Request Received",
          message: `A user has requested to cancel their booking for ${booking.room.title}.`,
          link: "/dashboard/vendor?tab=BOOKINGS"
        }
      });
    }

    return NextResponse.json(updatedBooking);
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error("Booking Cancel Request Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
