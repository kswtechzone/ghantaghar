import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const { id } = await params;
    
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });

    const room = await prisma.room.findUnique({
      where: { id },
      include: { hotel: true }
    });

    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

    // Validate ownership
    if (room.hotel.vendorId !== vendor.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    await prisma.room.delete({
      where: { id }
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const { id } = await params;
    const body = await req.json();
    
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });

    const room = await prisma.room.findUnique({
      where: { id },
      include: { hotel: true }
    });

    if (!room) return NextResponse.json({ error: "Room not found" }, { status: 404 });

    // Validate ownership
    if (room.hotel.vendorId !== vendor.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { title, category, description, pricing, amenities, isVisible, dynamicPricing } = body;
    const dataToUpdate: any = {};
    
    if (title) dataToUpdate.title = title;
    if (category) dataToUpdate.category = category;
    if (description) dataToUpdate.description = description;
    if (isVisible !== undefined) dataToUpdate.isVisible = isVisible;
    
    if (pricing) {
        const parsePrice = (val: any) => {
            if (val === "" || val === null || val === undefined) return null;
            const parsed = parseFloat(val);
            return isNaN(parsed) ? null : parsed;
        };

        dataToUpdate.pricing = {
            update: {
                price3hr: parsePrice(pricing.price3hr),
                price6hr: parsePrice(pricing.price6hr),
                price12hr: parsePrice(pricing.price12hr),
                price24hr: parsePrice(pricing.price24hr),
            }
        };
    }

    if (Array.isArray(amenities)) {
      dataToUpdate.amenities = {
        deleteMany: {},
        create: amenities.map((id: string) => ({ amenityId: id }))
      };
    }

    if (Array.isArray(dynamicPricing)) {
      dataToUpdate.dynamicPricing = {
        deleteMany: {},
        create: dynamicPricing.map((dp: any) => ({
          type: dp.type,
          date: dp.date || null,
          dayOfWeek: dp.dayOfWeek !== null && dp.dayOfWeek !== undefined ? Number(dp.dayOfWeek) : null,
          price3hr: parseFloat(dp.price3hr) || null,
          price6hr: parseFloat(dp.price6hr) || null,
          price12hr: parseFloat(dp.price12hr) || null,
          price24hr: parseFloat(dp.price24hr) || null,
          description: dp.description || ""
        }))
      };
    }

    await prisma.room.update({
      where: { id },
      data: dataToUpdate
    });


    return NextResponse.json({ success: true });
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
