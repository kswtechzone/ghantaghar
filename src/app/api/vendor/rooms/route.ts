import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function POST(req: Request) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const { hotelId, title, category, description, pricing, amenities, isVisible, dynamicPricing } = await req.json();
    
    // ... rest of validation ...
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
        category, 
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
        },
        dynamicPricing: {
          create: Array.isArray(dynamicPricing) ? dynamicPricing.map((dp: any) => ({
            type: dp.type,
            date: dp.date || null,
            dayOfWeek: dp.dayOfWeek !== null && dp.dayOfWeek !== undefined ? Number(dp.dayOfWeek) : null,
            price3hr: parseFloat(dp.price3hr) || null,
            price6hr: parseFloat(dp.price6hr) || null,
            price12hr: parseFloat(dp.price12hr) || null,
            price24hr: parseFloat(dp.price24hr) || null,
            description: dp.description || ""
          })) : []
        }
      },
      include: {
        pricing: true,
        dynamicPricing: true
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
