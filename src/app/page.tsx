import Link from "next/link";
import HeroSearch from "@/components/HeroSearch";
import HotelGridSection from "@/components/HotelGridSection";
import { prisma } from "@/lib/prisma";

// Next.js config to ensure the page accurately fetches fresh database results.
export const revalidate = 60; // Revalidate cache every 60 seconds

export default async function Home() {
  // Fetch ALL APPROVED hotels to determine the best cities by actual guest ratings
  const hotels = (await prisma.hotel.findMany({
    where: { status: "APPROVED" } as any,
    include: { reviews: true } as any
  })) as any[];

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

  // Sort by highest rating first, break ties with total hotel volume
  cityAverages.sort((a, b) => b.avg - a.avg || b.count - a.count);

  const topCities = cityAverages.slice(0, 3).map(c => c.city);
  const popularCities = cityAverages.slice(3, 7).map(c => c.city);

  // Fallbacks if DB has limited or no approved hotels yet
  const topRatedTabs = topCities.length > 0 ? topCities : ["Kathmandu", "Pokhara", "Lalitpur"];
  const popularTabs = popularCities.length > 0 ? popularCities : ["Chitwan", "Bhaktapur", "Biratnagar", "Lumbini"];

  return (
    <div className="animate-fade-in">
      {/* Hero Section */}
      <section style={{ 
        padding: "8rem 1rem 12rem 1rem", 
        textAlign: "center",
        background: "linear-gradient(rgba(15, 23, 42, 0.7), rgba(15, 23, 42, 0.7)), url('/images/hero.png') center/cover no-repeat",
        color: "white",
        borderBottom: "1px solid var(--border)"
      }}>
        <div className="container">
          <h1 style={{ fontSize: "3.5rem", marginBottom: "1.5rem", letterSpacing: "-0.02em", color: "white" }}>
            Book Premium Rooms <span style={{ color: "var(--primary)" }}>by the Hour</span>
          </h1>
          <p style={{ fontSize: "1.25rem", color: "var(--foreground)", opacity: 0.8, marginBottom: "2.5rem", maxWidth: "800px", margin: "0 auto 2.5rem auto" }}>
            Why pay for a full day? Choose flexible durations of 3, 6, 12, or 24 hours at top-rated hotels. Perfect for layovers, quick rests, or a day out.
          </p>
          
          <HeroSearch />
        </div>
      </section>

      {/* Top Rated Section */}
      <div style={{ marginTop: "2rem", paddingBottom: "2rem" }}>
        <HotelGridSection 
          title="Top Rated hoteL" 
          tabs={topRatedTabs} 
          sort="rating"
        />
      </div>

      {/* Recently Added Section */}
      <div style={{ paddingBottom: "4rem" }}>
        <HotelGridSection 
          title="Recently added hotels" 
          tabs={topRatedTabs} 
          sort="recent"
        />
      </div>
    </div>
  );
}
