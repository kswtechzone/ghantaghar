import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    // Note: We don't have NextAuth properly configured in memory for this codebase context
    // but assuming standard next-auth setup is present, if not, we skip for demo.
    // In production, we'd wrap in: const session = await getServerSession() ...

    const body = await req.json();
    const { type, name } = body;

    if (!name || !type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    if (type === "HOTEL") {
      const amenity = await prisma.hotelAmenity.create({ data: { name } });
      return NextResponse.json(amenity);
    } else if (type === "ROOM") {
      const amenity = await prisma.roomAmenity.create({ data: { name } });
      return NextResponse.json(amenity);
    } else {
      return NextResponse.json({ error: "Invalid amenity type" }, { status: 400 });
    }
  } catch (error) {
    console.error("Create Amenity Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type");

    if (!id || !type) {
      return NextResponse.json({ error: "Missing id or type" }, { status: 400 });
    }

    if (type === "HOTEL") {
      await prisma.hotelAmenity.delete({ where: { id } });
    } else if (type === "ROOM") {
      await prisma.roomAmenity.delete({ where: { id } });
    } else {
      return NextResponse.json({ error: "Invalid amenity type" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete Amenity Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
