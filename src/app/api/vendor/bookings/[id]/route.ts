import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const { status, rejectionReason } = await req.json(); // "ACCEPTED" or "REJECTED"
    const resolvedParams = await params;

    const VALID_STATUSES = ["ACCEPTED", "REJECTED", "CANCELLED"];
    if (!VALID_STATUSES.includes(status)) {
      return NextResponse.json({ error: "Invalid status update" }, { status: 400 });
    }
    
    if (status === "REJECTED" && (!rejectionReason || String(rejectionReason).trim() === "")) {
      return NextResponse.json({ error: "Rejection reason is mandatory." }, { status: 400 });
    }

    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId },
      include: { hotels: true }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });

    const hotelIds = vendor.hotels.map((h: any) => h.id);

    // Find the booking and ensure it belongs to the vendor's hotel
    const booking = await prisma.booking.findUnique({
      where: { id: resolvedParams.id },
      include: { room: true }
    });

    if (!booking || !hotelIds.includes(booking.room.hotelId)) {
      return NextResponse.json({ error: "Booking not found or unauthorized" }, { status: 403 });
    }

    const updatedBooking = await prisma.booking.update({
      where: { id: resolvedParams.id },
      data: { 
        status, 
        rejectionReason: status === "REJECTED" ? rejectionReason : null 
      }
    });

    // Notify the user about their booking status
    const getNotificationTitle = () => {
      if (status === "ACCEPTED") return "Booking Accepted";
      if (status === "REJECTED") return "Booking Rejected";
      if (status === "CANCELLED") return "Booking Cancelled";
      return `Booking ${status}`;
    };

    const getNotificationMessage = () => {
      if (status === "CANCELLED") return `Your booking for ${booking.room.title} has been cancelled successfully.`;
      return `Your booking request for ${booking.room.title} has been ${status.toLowerCase()}.${status === "REJECTED" ? ` Reason: ${rejectionReason}` : ""}`;
    };

    await prisma.notification.create({
      data: {
        userId: booking.userId,
        title: getNotificationTitle(),
        message: getNotificationMessage(),
        link: "/dashboard/user?tab=BOOKINGS"
      }
    });

    return NextResponse.json(updatedBooking);
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
