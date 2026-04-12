import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const { hotelId, title, category, description, pricing, amenities, isVisible } = await req.json();
    
    // Validate vendor owns the hotel
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor not found" }, { status: 404 });

    const hotel = await prisma.hotel.findFirst({
      where: { id: hotelId, vendorId: vendor.id }
    });

    if (!hotel) return NextResponse.json({ error: "Hotel not found or unauthorized" }, { status: 403 });

    const parsePrice = (val: any) => {
      if (val === "" || val === null || val === undefined) return null;
      const parsed = parseFloat(val);
      return isNaN(parsed) ? null : parsed;
    };

    const newRoom = await prisma.room.create({
      data: {
        hotelId,
        title,
        category, // STANDARD, ECONOMIC, PREMIUM
        description,
        isVisible: isVisible !== undefined ? isVisible : true,
        pricing: {
          create: {
            price3hr: parsePrice(pricing.price3hr),
            price6hr: parsePrice(pricing.price6hr),
            price12hr: parsePrice(pricing.price12hr),
            price24hr: parsePrice(pricing.price24hr),
          }
        },
        amenities: {
          create: Array.isArray(amenities) ? amenities.map((id: string) => ({ amenityId: id })) : []
        }
      },
      include: {
        pricing: true,
      }
    });

    return NextResponse.json(newRoom, { status: 201 });
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
