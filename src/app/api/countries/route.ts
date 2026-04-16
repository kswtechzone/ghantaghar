import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    // Get unique countries from LocationCountry table
    const countriesFromTables = await prisma.locationCountry.findMany({
      select: { name: true },
      orderBy: { name: "asc" }
    });

    // Also get unique countries from Hotel table (just in case some aren't in the location table yet)
    const hotels = await prisma.hotel.findMany({
      select: { country: true },
      where: { 
        country: { not: null },
        status: "APPROVED",
        vendor: { is: { approvalStatus: "APPROVED", isArchived: false } }
      },
      distinct: ['country']
    });

    const uniqueCountries = Array.from(new Set([
      ...countriesFromTables.map(c => c.name),
      ...hotels.map(h => h.country as string)
    ])).sort();

    return NextResponse.json(uniqueCountries);
  } catch (error) {
    console.error("Fetch Countries Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
