import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireAuth(["USER", "VENDOR", "ADMIN"]);
    
    const bookings = await prisma.booking.findMany({
      where: { userId: session.userId },
      include: {
        room: {
          include: {
            hotel: {
              select: {
                id: true,
                name: true,
                city: true,
                country: true,
                coverImage: true
              }
            }
          }
        },
        purpose: true
      },
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(bookings);
  } catch (error: any) {
    console.error("Fetch User Bookings Error:", error);
    return NextResponse.json({ error: error.message || "Internal server error" }, { status: 401 });
  }
}
