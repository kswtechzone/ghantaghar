import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import BookingForm from "./BookingForm"; // Needs to be explicitly created as Client Component
import ReviewsSection from "./ReviewsSection";
import GalleryGrid from "@/components/GalleryGrid";
import FavoriteButton from "@/components/FavoriteButton";

export default async function HotelDetails({ params }: { params: Promise<{ id: string }> }) {
  // Wait for params in nextjs 15
  const paramData = await params;
  
  const hotel = (await prisma.hotel.findFirst({
    where: { 
      id: paramData.id,
      status: "APPROVED",
      vendor: { approvalStatus: "APPROVED" }
    },
    include: {
      reviews: {
        orderBy: { createdAt: "desc" }
      },
      hotelAmenities: {
        include: { amenity: true }
      },
      images: true,
      rooms: {
        include: { pricing: true, images: true, amenities: { include: { amenity: true }} }
      }
    }
  })) as any;

  if (!hotel) {
    notFound();
  }

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>
      <div style={{ marginBottom: "3rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
          <h1 style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>{hotel.name}</h1>
          <FavoriteButton hotelId={hotel.id} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "2rem" }}>
          <p style={{ color: "var(--secondary-foreground)", fontSize: "1.1rem", margin: 0 }}>
            📍 {hotel.street ? `${hotel.street}, ` : ''}{hotel.city}, {hotel.district ? `${hotel.district}, ` : ''}{hotel.country} {hotel.zipCode}
          </p>
          {hotel.googleMapsLink && (
            <a 
              href={hotel.googleMapsLink} 
              target="_blank" 
              rel="noopener noreferrer"
              style={{ fontSize: "0.875rem", color: "var(--background)", backgroundColor: "var(--primary)", padding: "0.25rem 0.75rem", borderRadius: "1rem", textDecoration: "none", fontWeight: "bold" }}
            >
              View on Map ↗
            </a>
          )}
        </div>
        
        {hotel.hotelAmenities && hotel.hotelAmenities.length > 0 && (
          <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginBottom: "2rem" }}>
            {hotel.hotelAmenities.map((aMap: any) => (
              <span key={aMap.id} style={{ padding: "0.25rem 0.75rem", backgroundColor: "var(--accent)", color: "white", borderRadius: "1rem", fontSize: "0.85rem", fontWeight: "bold" }}>
                ✓ {aMap.amenity.name}
              </span>
            ))}
          </div>
        )}

        {/* Gallery Section */}
        <GalleryGrid 
           coverImage={hotel.coverImage} 
           images={[
             ...((hotel as any).images?.map((img: any) => img.imageUrl) || []), 
             ...(hotel.rooms.flatMap((r: any) => r.images || []).map((img: any) => img.imageUrl))
           ]} 
        />

        <h3 style={{ marginBottom: "1rem" }}>About This Property</h3>
        <p style={{ lineHeight: 1.6, color: "var(--foreground)", opacity: 0.9 }}>{hotel.description}</p>
      </div>

      <h2 style={{ marginBottom: "2rem" }}>Available Rooms & Hourly Rates</h2>
      <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        {hotel.rooms.length === 0 ? (
          <p>No rooms available at this hotel yet.</p>
        ) : (
          hotel.rooms.map((room: any) => (
            <div key={room.id} className="card" style={{ display: "flex", flexWrap: "wrap", gap: "2rem" }}>
              <div style={{ flex: "1 1 300px" }}>
                {room.images && room.images.length > 0 ? (
                  <div style={{ height: "250px", backgroundImage: `url('${room.images[0].imageUrl}')`, backgroundPosition: "center", backgroundSize: "cover", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)" }}></div>
                ) : (
                  <div style={{ height: "250px", background: "var(--secondary)", borderRadius: "var(--radius)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <span style={{ fontSize: "4rem", opacity: 0.5 }}>🛏️</span>
                  </div>
                )}
              </div>
              
              <div style={{ flex: "2 1 400px", display: "flex", flexDirection: "column" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                  <div>
                    <h3 style={{ margin: "0 0 0.25rem 0", fontSize: "1.5rem" }}>{room.title}</h3>
                    <span className="btn btn-outline" style={{ padding: "0.15rem 0.5rem", fontSize: "0.75rem", pointerEvents: "none" }}>{room.category}</span>
                  </div>
                </div>
                
                <p style={{ color: "var(--secondary-foreground)", marginBottom: "2rem" }}>
                  {room.description}
                </p>

                {room.pricing ? (
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: "1rem", marginBottom: "2rem" }}>
                    <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", textAlign: "center" }}>
                      <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>3 Hours</p>
                      <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.25rem" }}>${room.pricing.price3hr}</p>
                    </div>
                    <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", textAlign: "center" }}>
                      <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>6 Hours</p>
                      <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.25rem" }}>${room.pricing.price6hr}</p>
                    </div>
                    <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", textAlign: "center" }}>
                      <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>12 Hours</p>
                      <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.25rem" }}>${room.pricing.price12hr}</p>
                    </div>
                    <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", textAlign: "center" }}>
                      <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>Full Day</p>
                      <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.25rem" }}>${room.pricing.price24hr}</p>
                    </div>
                  </div>
                ) : (
                  <p style={{ color: "var(--destructive)" }}>Pricing not set for this room.</p>
                )}

                <div style={{ marginTop: "auto" }}>
                  <BookingForm roomId={room.id} pricing={room.pricing} />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <ReviewsSection hotelId={hotel.id} initialReviews={hotel.reviews || []} />
    </div>
  );
}
