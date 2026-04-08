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
      await prisma.hotel.update({
        where: { id: hotelId },
        data: { deletionRequest: false }
      });
      return NextResponse.json({ success: true });
    }

    // Update hotel status
    if (body.status) {
      await prisma.hotel.update({
        where: { id: hotelId },
        data: { status: body.status }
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

    // Permanently delete the property
    await prisma.hotel.delete({
      where: { id: hotelId }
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
