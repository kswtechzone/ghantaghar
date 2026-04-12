import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const { status, rejectionReason } = await req.json(); // "ACCEPTED" or "REJECTED"
    const resolvedParams = await params;

    if (status !== "ACCEPTED" && status !== "REJECTED") {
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
    await prisma.notification.create({
      data: {
        userId: booking.userId,
        title: `Booking ${status === "ACCEPTED" ? "Accepted" : "Rejected"}`,
        message: `Your booking request for ${booking.room.title} has been ${status.toLowerCase()}.${status === "REJECTED" ? ` Reason: ${rejectionReason}` : ""}`,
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
