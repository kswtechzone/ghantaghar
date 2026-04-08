import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await requireAuth(["VENDOR"]);
    const paramData = await params;
    
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });

    // Validate ownership
    const hotel = await prisma.hotel.findFirst({
      where: { id: paramData.id, vendorId: vendor.id }
    });

    if (!hotel) return NextResponse.json({ error: "Hotel not found" }, { status: 404 });

    if (vendor.approvalStatus === "APPROVED") {
      return NextResponse.json({ error: "Approved vendors cannot delete hotels directly. Please request deletion." }, { status: 403 });
    }

    await prisma.hotel.delete({
      where: { id: paramData.id }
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
    const paramData = await params;
    const body = await req.json();
    
    const vendor = await prisma.vendor.findUnique({
      where: { userId: session.userId }
    });

    if (!vendor) return NextResponse.json({ error: "Vendor profile not found" }, { status: 404 });

    const hotel = await prisma.hotel.findFirst({
      where: { id: paramData.id, vendorId: vendor.id }
    });

    if (!hotel) return NextResponse.json({ error: "Hotel not found" }, { status: 404 });

    // Handle deletion request separately (allowed for approved vendors)
    if (body.deletionRequest !== undefined) {
      await prisma.hotel.update({
        where: { id: paramData.id },
        data: { deletionRequest: body.deletionRequest }
      });
      return NextResponse.json({ success: true });
    }

    // For other edits, prevent if approved
    if (vendor.approvalStatus === "APPROVED") {
      return NextResponse.json({ error: "Approved vendors cannot edit properties directly." }, { status: 403 });
    }

    // Process other fields (name, description, address, etc.)
    const { name, country, district, city, street, description } = body;
    const dataToUpdate: any = {};
    if (name) dataToUpdate.name = name;
    if (country) dataToUpdate.country = country;
    if (district) dataToUpdate.district = district;
    if (city) dataToUpdate.city = city;
    if (street) dataToUpdate.street = street;
    if (description) dataToUpdate.description = description;

    await prisma.hotel.update({
      where: { id: paramData.id },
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
