import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const hotelAmenities = await prisma.hotelAmenity.findMany();
    const roomAmenities = await prisma.roomAmenity.findMany();

    return NextResponse.json({
      hotelAmenities,
      roomAmenities
    });
  } catch (error) {
    console.error("Fetch Amenities Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
