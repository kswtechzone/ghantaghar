import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const location = searchParams.get("location");
    const country = searchParams.get("country");
    const district = searchParams.get("district");
    const duration = searchParams.get("duration"); // e.g. 3hr, 6hr, 12hr, 24hr
    const purposeId = searchParams.get("purposeId");

    // Build filter conditionally
    const whereClause: any = {
      vendor: { is: { approvalStatus: "APPROVED", isArchived: false } },
      status: "APPROVED"
    };

    if (country) {
      whereClause.country = { equals: country };
    }

    if (district) {
      whereClause.district = { equals: district };
    }

    if (location) {
      whereClause.OR = [
        { location: { contains: location } },
        { city: { contains: location } },
        { district: { contains: location } },
        { country: { contains: location } },
        { street: { contains: location } }
      ];
    }

    if (purposeId) {
      whereClause.stayPurposes = {
        some: { purposeId: purposeId }
      };
    }

    if (duration) {
      let priceField = `price${duration}`;
      const hoursCount = parseInt(duration);
      // Map all multi-day stays (24hr, 48hr, 72hr, etc.) to the 24hr pricing bucket
      if (hoursCount >= 24) {
        priceField = "price24hr";
      }

      whereClause.rooms = {
        some: {
          pricing: {
            [priceField]: { gt: 0 }
          }
        }
      };
    }

    const sort = searchParams.get("sort");
    const minRating = searchParams.get("minRating");
    const amenities = searchParams.get("amenities"); // comma separated IDs

    if (minRating) {
      // We can't easily filter by AVG rating in Prisma where clause because it's a calculated field
      // We'll filter in-memory for this case after fetching.
    }

    if (amenities) {
      const amenityIds = amenities.split(",");
      whereClause.hotelAmenities = {
        some: {
          amenityId: { in: amenityIds }
        }
      };
    }

    let hotels = await prisma.hotel.findMany({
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

    // Filtering by Rating
    if (minRating) {
      const min = parseFloat(minRating);
      hotels = hotels.filter((h: any) => {
        if (!h.reviews || h.reviews.length === 0) return min === 0;
        const avg = h.reviews.reduce((acc: number, r: any) => acc + r.rating, 0) / h.reviews.length;
        return avg >= min;
      });
    }

    // Sorting Logic
    if (sort === "recent") {
      hotels.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (sort === "rating") {
      hotels.sort((a: any, b: any) => {
        const avgA = a.reviews && a.reviews.length > 0 ? a.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / a.reviews.length : 0;
        const avgB = b.reviews && b.reviews.length > 0 ? b.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / b.reviews.length : 0;
        return avgB - avgA;
      });
    } else if (sort === "price_asc" || sort === "price_desc") {
      const isAsc = sort === "price_asc";
      const priceField = duration ? (parseInt(duration) >= 24 ? "price24hr" : `price${duration}`) : "price24hr";

      hotels.sort((a: any, b: any) => {
        const getMinPrice = (h: any) => {
          const prices = h.rooms?.map((r: any) => r.pricing?.[priceField]).filter((p: number) => p > 0);
          return prices && prices.length > 0 ? Math.min(...prices) : (isAsc ? Infinity : -Infinity);
        };
        const priceA = getMinPrice(a);
        const priceB = getMinPrice(b);
        return isAsc ? priceA - priceB : priceB - priceA;
      });
    }

    return NextResponse.json(hotels);
  } catch (error) {
    console.error("Fetch Hotels Error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
