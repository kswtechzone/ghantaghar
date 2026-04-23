import { NextResponse, NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !["ADMIN", "SUPER_ADMIN"].includes(session.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { type, name, countryId, districtId } = await req.json();

    if (!name) {
      return NextResponse.json({ error: "Name is required" }, { status: 400 });
    }

    if (type === "COUNTRY") {
      const country = await prisma.locationCountry.create({
        data: { name }
      });
      return NextResponse.json(country);
    } 
    
    if (type === "DISTRICT") {
      if (!countryId) return NextResponse.json({ error: "countryId is required" }, { status: 400 });
      const district = await prisma.locationDistrict.create({
        data: { name, countryId }
      });
      return NextResponse.json(district);
    }
    
    if (type === "CITY") {
      if (!districtId) return NextResponse.json({ error: "districtId is required" }, { status: 400 });
      const city = await prisma.locationCity.create({
        data: { name, districtId }
      });
      return NextResponse.json(city);
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error: any) {
    console.error("Failed to create location:", error);
    // Ignore unique constraint violations for friendlier error messages
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: "This location already exists." }, { status: 400 });
    }
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await getSession();
    if (!session || !["ADMIN", "SUPER_ADMIN"].includes(session.role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");

    if (!type || !id) {
      return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
    }

    if (type === "COUNTRY") {
      await prisma.locationCountry.delete({ where: { id } });
    } else if (type === "DISTRICT") {
      await prisma.locationDistrict.delete({ where: { id } });
    } else if (type === "CITY") {
      await prisma.locationCity.delete({ where: { id } });
    } else {
      return NextResponse.json({ error: "Invalid type" }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Failed to delete location:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
