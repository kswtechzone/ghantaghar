import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireAuth(["VENDOR"]);

    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId },
      include: { hotels: true }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });

    const hotelIds = vendor.hotels.map(h => h.id);

    let bookings: any[] = [];
    try {
      bookings = await prisma.booking.findMany({
        where: {
          room: {
            hotelId: { in: hotelIds }
          }
        },
        include: {
          room: true,
          user: {
            select: { 
              name: true, 
              email: true, 
              phone: true, 
              address: true, 
              image: true, 
              dateOfBirth: true,
              documents: true 
            }
          }
        },
        orderBy: { createdAt: 'desc' }
      });
    } catch (e: any) {
      console.error("Vendor Bookings: Failed to fetch", e);
      throw new Error("Failed to fetch bookings: " + e.message);
    }

    return NextResponse.json(bookings);
  } catch (error: any) {
    console.error("Vendor Bookings Fetch Error:", error);
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 500 });
  }
}
