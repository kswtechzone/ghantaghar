import Link from "next/link";
import HeroSearch from "@/components/HeroSearch";
import HotelGridSection from "@/components/HotelGridSection";
import { prisma } from "@/lib/prisma";

// Next.js config to ensure the page accurately fetches fresh database results.
export const revalidate = 60; // Revalidate cache every 60 seconds

export default async function Home() {
  let hotels: any[] = [];
  try {
    // Fetch a sample of APPROVED hotels to determine best cities efficiently
    hotels = (await prisma.hotel.findMany({
      where: { 
        status: "APPROVED",
        vendor: { is: { approvalStatus: "APPROVED", isArchived: false } }
      } as any,
      select: {
        id: true,
        city: true,
        createdAt: true,
        reviews: {
          select: { rating: true }
        }
      } as any,
      take: 200, // Safety limit for home page aggregation
    })) as any[];
  } catch (error) {
    console.error("Failed to fetch hotels for Home page:", error);
    // Continue with empty hotels array, fallbacks will kick in
  }

  // Calculate average ratings and group by city
  const cityRatingScores: Record<string, number> = {};
  const cityHotelCounts: Record<string, number> = {};

  hotels.forEach((hotel: any) => {
    if (!hotel.city) return;
    
    let sum = 0;
    if (hotel.reviews && hotel.reviews.length > 0) {
      sum = hotel.reviews.reduce((acc: number, cur: any) => acc + cur.rating, 0) / hotel.reviews.length;
    } else {
      sum = 4.0; // Default baseline rating for unreviewed hotels to still show up
    }
    
    const city = hotel.city.trim();
    if (!cityRatingScores[city]) {
      cityRatingScores[city] = 0;
      cityHotelCounts[city] = 0;
    }
    
    cityRatingScores[city] += sum;
    cityHotelCounts[city] += 1;
  });

  // Average rating per city
  const cityAverages = Object.keys(cityRatingScores).map(city => ({
    city,
    avg: cityRatingScores[city] / cityHotelCounts[city],
    count: cityHotelCounts[city]
  }));

  // Sort by highest rating first
  cityAverages.sort((a, b) => b.avg - a.avg || b.count - a.count);

  const toTitleCase = (str: string) => str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

  // Top Rated Tabs (Sorted by Rating)
  const topRatedTabs = ["All", ...cityAverages
    .slice(0, 4)
    .map(c => toTitleCase(c.city))];

  // Recently Added Tabs (Sorted by CreatedAt of hotels in those cities)
  const citiesByRecency = [...hotels]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .map(h => h.city ? toTitleCase(h.city.trim()) : null)
    .filter((city, index, self): city is string => city !== null && self.indexOf(city) === index) // Unique cities
    .slice(0, 4);

  const recentTabs = ["All", ...(citiesByRecency.length > 0 ? citiesByRecency : topRatedTabs.slice(1))];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section className="hero-section" style={{ 
        textAlign: "center",
        borderBottom: "1px solid var(--border)"
      }}>
        <div className="container">
          <h1>
            Book Premium Rooms <span style={{ color: "var(--primary)" }}>by the Hour</span>
          </h1>
          <p>
            Why pay for a full day? Choose flexible durations of 3, 6, 12, or 24 hours at top-rated hotels. Perfect for layovers, quick rests, or a day out.
          </p>
          
          <HeroSearch />
        </div>
      </section>

      {/* Recently Added Section */}
      <div style={{ marginTop: "2rem", paddingBottom: "2rem" }}>
        <HotelGridSection 
          title="Recently Added Hotels" 
          tabs={recentTabs} 
          sort="recent"
        />
      </div>

      {/* Top Rated Section */}
      <div style={{ paddingBottom: "4rem" }}>
        <HotelGridSection 
          title="Top Rated Hotels" 
          tabs={topRatedTabs} 
          sort="rating"
        />
      </div>
    </div>
  );
}
