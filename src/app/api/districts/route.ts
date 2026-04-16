import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const countryName = searchParams.get("country");

    if (!countryName) {
      return NextResponse.json({ error: "Country name is required" }, { status: 400 });
    }

    // Find the country first
    const country = await prisma.locationCountry.findUnique({
      where: { name: countryName },
      include: {
        districts: {
          select: { name: true },
          orderBy: { name: "asc" }
        }
      }
    });

    if (!country) {
      // If not in LocationCountry, check Hotel table for any districts used there
      const hotels = await prisma.hotel.findMany({
        select: { district: true },
        where: { 
          country: countryName,
          district: { not: null },
          status: "APPROVED",
          vendor: { is: { approvalStatus: "APPROVED", isArchived: false } }
        },
        distinct: ['district']
      });
      
      const uniqueDistricts = hotels
        .map(h => h.district as string)
        .filter(d => d && d.trim() !== "")
        .sort();
        
      return NextResponse.json(uniqueDistricts);
    }

    return NextResponse.json(country.districts.map(d => d.name));
  } catch (error) {
    console.error("Fetch Districts Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
