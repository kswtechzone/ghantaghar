import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import BookingForm from "./BookingForm"; // Needs to be explicitly created as Client Component
import ReviewsSection from "./ReviewsSection";
import GalleryGrid from "@/components/GalleryGrid";
import FavoriteButton from "@/components/FavoriteButton";

// Ensure the map iframe fills its container completely
const MapWrapperStyles = `
  .map-container iframe {
    width: 100% !important;
    height: 100% !important;
    border: 0;
  }
`;

export default async function HotelDetails({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ id: string }>,
  searchParams: Promise<{ 
    checkin?: string; 
    checkinTime?: string; 
    duration?: string; 
    checkout?: string; 
    purposeId?: string; 
  }>
}) {
  // Wait for params in nextjs 15
  const paramData = await params;
  const searchData = await searchParams;
  const initialDate = searchData.checkin;
  const initialTime = searchData.checkinTime;
  const initialDuration = searchData.duration;
  const initialCheckout = searchData.checkout;
  const initialPurposeId = searchData.purposeId;
  
  const hotel = (await prisma.hotel.findFirst({
    where: { 
      id: paramData.id,
      status: "APPROVED",
      vendor: { is: { approvalStatus: "APPROVED", isArchived: false } }
    },
    include: {
      reviews: {
        orderBy: { createdAt: "desc" }
      },
      hotelAmenities: {
        include: { amenity: true }
      },
      stayPurposes: {
        include: { purpose: true }
      },
      images: true,
      rooms: {
        where: { isVisible: true },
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
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem", flexWrap: "wrap" }}>
          <h1 style={{ fontSize: "clamp(1.5rem, 5vw, 2.5rem)", marginBottom: "0.5rem" }}>{hotel.name}</h1>
          <FavoriteButton hotelId={hotel.id} />
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "1rem", flexWrap: "wrap", marginBottom: "1.5rem" }}>
          <p style={{ color: "var(--secondary-foreground)", fontSize: "clamp(0.85rem, 3vw, 1.1rem)", margin: 0 }}>
            📍 {hotel.street ? `${hotel.street}, ` : ''}{hotel.city}, {hotel.district ? `${hotel.district}, ` : ''}{hotel.country} {hotel.zipCode}
          </p>
        </div>
        
        {hotel.hotelAmenities && hotel.hotelAmenities.length > 0 && (
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "2rem" }}>
            {hotel.hotelAmenities.map((aMap: any) => (
              <span key={aMap.id} style={{ padding: "0.2rem 0.5rem", backgroundColor: "var(--accent)", color: "white", borderRadius: "100px", fontSize: "clamp(0.7rem, 2.5vw, 0.85rem)", fontWeight: "bold" }}>
                ✓ {aMap.amenity.name}
              </span>
            ))}
          </div>
        )}

        {/* Gallery Section - Restored to above description */}
        <div style={{ marginBottom: "3rem" }}>
          <GalleryGrid 
            coverImage={hotel.coverImage} 
            images={[
              ...((hotel as any).images?.map((img: any) => img.imageUrl) || []), 
              ...(hotel.rooms.flatMap((r: any) => r.images || []).map((img: any) => img.imageUrl))
            ]} 
          />
        </div>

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
                    {room.pricing.price3hr > 0 && (
                      <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", textAlign: "center" }}>
                        <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>3 Hours</p>
                        <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.25rem" }}>${room.pricing.price3hr}</p>
                      </div>
                    )}
                    {room.pricing.price6hr > 0 && (
                      <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", textAlign: "center" }}>
                        <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>6 Hours</p>
                        <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.25rem" }}>${room.pricing.price6hr}</p>
                      </div>
                    )}
                    {room.pricing.price12hr > 0 && (
                      <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", textAlign: "center" }}>
                        <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>12 Hours</p>
                        <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.25rem" }}>${room.pricing.price12hr}</p>
                      </div>
                    )}
                    {room.pricing.price24hr > 0 && (
                      <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", textAlign: "center" }}>
                        <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>Full Day</p>
                        <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.25rem" }}>${room.pricing.price24hr}</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <p style={{ color: "var(--destructive)" }}>Pricing not set for this room.</p>
                )}

                <div style={{ marginTop: "auto" }}>
                  <BookingForm 
                    roomId={room.id} 
                    pricing={room.pricing} 
                    initialDate={initialDate} 
                    initialTime={initialTime}
                    initialDuration={initialDuration}
                    initialCheckout={initialCheckout}
                    initialPurposeId={initialPurposeId}
                    availablePurposes={hotel.stayPurposes?.map((sp: any) => sp.purpose) || []}
                  />
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {hotel.googleMapsLink && (
        <div className="card" style={{ padding: "1.5rem", marginBottom: "3rem" }}>
          <style dangerouslySetInnerHTML={{ __html: MapWrapperStyles }} />
          <h3 style={{ marginBottom: "1.5rem" }}>📍 Exploration Map</h3>
          <div 
            className="map-container"
            style={{ 
              width: "100%", 
              height: "450px", 
              borderRadius: "var(--radius)", 
              overflow: "hidden",
              boxShadow: "var(--shadow-md)"
            }}
            dangerouslySetInnerHTML={{ __html: hotel.googleMapsLink }}
          >
          </div>
        </div>
      )}

      <ReviewsSection hotelId={hotel.id} initialReviews={hotel.reviews || []} />
    </div>
  );
}
