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

    const hotel = await prisma.hotel.findFirst({
      where: { id: paramData.id, vendorId: vendor.id }
    });

    if (!hotel) return NextResponse.json({ error: "Hotel not found" }, { status: 404 });

    if (vendor.approvalStatus === "APPROVED") {
      return NextResponse.json(
        { error: "Approved vendors cannot delete hotels directly. Please request deletion." },
        { status: 403 }
      );
    }

    // Suspend (archive) instead of direct deletion
    await prisma.hotel.update({
      where: { id: paramData.id },
      data: { status: "SUSPENDED" }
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

    // Note: Hotel-level deletion requests are deprecated. 
    // Vendors should use the Profile-level archive/deletion flow.
    if (body.deletionRequest !== undefined) {
       return NextResponse.json({ error: "Hotel-level deletion requests are moved to Profile Settings." }, { status: 400 });
    }

    // Process editable fields: name, street, description (country/district/city are locked)
    const { name, street, description, stayPurposes, hotelAmenities, googleMapsLink } = body;
    const dataToUpdate: any = {};
    if (name) dataToUpdate.name = name;
    if (street) dataToUpdate.street = street;
    if (description) dataToUpdate.description = description;
    if (googleMapsLink !== undefined) dataToUpdate.googleMapsLink = googleMapsLink;

    if (Array.isArray(stayPurposes)) {
      dataToUpdate.stayPurposes = {
        deleteMany: {},
        create: stayPurposes.map((id: string) => ({ purposeId: id }))
      };
    }

    if (Array.isArray(hotelAmenities)) {
      dataToUpdate.hotelAmenities = {
        deleteMany: {},
        create: hotelAmenities.map((id: string) => ({ amenityId: id }))
      };
    }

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
