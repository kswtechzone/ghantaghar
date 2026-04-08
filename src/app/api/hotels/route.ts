import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const location = searchParams.get("location");
    const duration = searchParams.get("duration"); // e.g. 3hr, 6hr, 12hr, 24hr

    // Build filter conditionally
    const whereClause: any = {
      vendor: { approvalStatus: "APPROVED" },
      status: "APPROVED"
    };
    if (location) {
      whereClause.location = { contains: location }; 
    }

    if (duration) {
      const priceField = `price${duration}` as keyof typeof whereClause.rooms; // price3hr, price24hr
      whereClause.rooms = {
        some: {
          pricing: {
            [priceField]: { gt: 0 }
          }
        }
      };
    }

    const sort = searchParams.get("sort");

    const hotels = await prisma.hotel.findMany({
      where: whereClause,
      include: {
        hotelAmenities: {
          include: { amenity: true }
        },
        images: true,
        reviews: true,
        rooms: {
          include: {
            pricing: true,
            images: true,
            amenities: {
              include: { amenity: true }
            }
          }
        }
      }
    });

    if (sort === "recent") {
      hotels.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sort === "rating") {
      hotels.sort((a: any, b: any) => {
        const avgA = a.reviews && a.reviews.length > 0 ? a.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / a.reviews.length : 0;
        const avgB = b.reviews && b.reviews.length > 0 ? b.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / b.reviews.length : 0;
        return avgB - avgA;
      });
    }

    return NextResponse.json(hotels);
  } catch (error) {
    console.error("Fetch Hotels Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
