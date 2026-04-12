import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAuth(["ADMIN"]);
    const paramData = await params;
    const body = await req.json();

    const hotelId = paramData.id;

    // Reject a deletion request
    if (body.rejectDeletionRequest === true) {
      const hotel = await prisma.hotel.update({
        where: { id: hotelId },
        data: { deletionRequest: false },
        include: { vendor: true }
      });

      // Notify Vendor that rejection was handled
      await prisma.notification.create({
        data: {
          userId: hotel.vendor.userId,
          title: "❌ Deletion Request Rejected",
          message: `Admin has rejected your deletion request for "${hotel.name}". The property remains active.`,
          link: "/dashboard/vendor"
        }
      });

      return NextResponse.json({ success: true });
    }

    // Update hotel status (also clears deletionRequest)
    if (body.status) {
      const hotel = await prisma.hotel.update({
        where: { id: hotelId },
        data: { status: body.status, deletionRequest: false },
        include: { vendor: true }
      });

      // Notify Vendor about status change
      const isSus = body.status === "SUSPENDED";
      await prisma.notification.create({
        data: {
          userId: hotel.vendor.userId,
          title: isSus ? "🗑️ Property Deleted" : "✅ Property Restored",
          message: isSus 
            ? `Your property "${hotel.name}" has been deleted by the admin.`
            : `Your property "${hotel.name}" has been restored and is now visible to guests again.`,
          link: "/dashboard/vendor"
        }
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  } catch (error: any) {
    if (error.message === "Unauthorized" || error.message === "Forbidden") {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }
    console.error(error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireAuth(["ADMIN"]);
    const paramData = await params;
    const hotelId = paramData.id;

    // Suspend the property instead of permanently deleting (archive it)
    const hotel = await prisma.hotel.update({
      where: { id: hotelId },
      data: { status: "SUSPENDED", deletionRequest: false },
      include: { vendor: true }
    });

    // Notify Vendor
    await prisma.notification.create({
      data: {
        userId: hotel.vendor.userId,
        title: "🗑️ Property Deleted",
        message: `Your property "${hotel.name}" has been deleted by the admin.`,
        link: "/dashboard/vendor"
      }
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
