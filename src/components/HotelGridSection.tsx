"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface HotelGridSectionProps {
  title: string;
  tabs: string[];
  sort?: "rating" | "recent";
}

export default function HotelGridSection({ title, tabs, sort }: HotelGridSectionProps) {
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);

  useEffect(() => {
    setLoading(true);
    // Fetch hotels for the active tab (location)
    let url = `/api/hotels?`;
    if (activeTab !== "All") {
      url += `location=${encodeURIComponent(activeTab)}&`;
    }
    if (sort) url += `sort=${sort}`;
    
    fetch(url)
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) {
          setHotels(data.slice(0, 8)); // Show top 8 for the grid (2 rows of 4)
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });

    // Fetch user favorites
    fetch("/api/user/favorites")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setFavorites(data);
      }).catch(err => console.error(err));
  }, [activeTab]);

  const toggleFavorite = async (e: React.MouseEvent, hotelId: string) => {
    e.preventDefault();
    e.stopPropagation();
    
    const isFav = favorites.includes(hotelId);
    setFavorites(prev => isFav ? prev.filter(id => id !== hotelId) : [...prev, hotelId]);

    try {
      if (isFav) {
        await fetch(`/api/user/favorites?hotelId=${hotelId}`, { method: "DELETE" });
      } else {
        await fetch("/api/user/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ hotelId })
        });
      }
    } catch(err) {
      console.error("Failed to toggle favorite", err);
    }
  };

  return (
    <section className="container" style={{ padding: "var(--space-6) var(--container-px)", paddingBottom: "var(--space-5)" }}>
      <h2 style={{ fontSize: "var(--text-3xl)", marginBottom: "var(--space-4)" }}>{title}</h2>
      
      {/* Tabs */}
      <div style={{ display: "flex", gap: "2rem", borderBottom: "1px solid var(--border)", marginBottom: "2rem" }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "var(--space-2) 0",
              fontSize: "var(--text-xl)",
              fontWeight: activeTab === tab ? "bold" : "normal",
              color: activeTab === tab ? "var(--foreground)" : "var(--secondary-foreground)",
              background: "none",
              border: "none",
              borderBottom: activeTab === tab ? "3px solid var(--foreground)" : "3px solid transparent",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <div style={{ height: "400px", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--secondary-foreground)" }}>
          Loading hotels looking for {activeTab}...
        </div>
      ) : hotels.length === 0 ? (
        <div style={{ height: "400px", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--secondary-foreground)", border: "1px dashed var(--border)", borderRadius: "var(--radius)" }}>
          No hotels found in {activeTab} yet.
        </div>
      ) : (
        <div className="home-hotel-grid">
          {hotels.map(hotel => {
            // Find lowest available rate across all durations and its label
            let bestOffer: { price: number; label: string } | null = null;
            if (hotel.rooms?.length > 0) {
              const allOffers = hotel.rooms.flatMap((r: any) => {
                const p = r.pricing;
                return p ? [
                  { price: p.price3hr, label: "3 hrs" },
                  { price: p.price6hr, label: "6 hrs" },
                  { price: p.price12hr, label: "12 hrs" },
                  { price: p.price24hr, label: "24 hrs" }
                ] : [];
              }).filter((offer: any) => offer.price && offer.price > 0);
              
              if (allOffers.length > 0) {
                allOffers.sort((a: any, b: any) => a.price - b.price);
                bestOffer = allOffers[0];
              }
            }

            // Calculate Rating
            let avgRating = 0;
            let reviewCount = 0;
            if (hotel.reviews && hotel.reviews.length > 0) {
              const sum = hotel.reviews.reduce((acc: number, cur: any) => acc + cur.rating, 0);
              avgRating = Number((sum / hotel.reviews.length).toFixed(1));
              reviewCount = hotel.reviews.length;
            }

            // Get a cover image dynamically
            const coverImg = hotel.coverImage || hotel.images?.[0]?.imageUrl || hotel.rooms?.[0]?.images?.[0]?.imageUrl || "/images/hero.png";
            
            const isFavorite = favorites.includes(hotel.id);

            return (
               <Link 
                 key={hotel.id} 
                 href={`/hotel/${hotel.id}`} 
                 className="hotel-card"
                 style={{ 
                   textDecoration: "none",
                   height: "100%",
                   display: "flex",
                   flexDirection: "column"
                 }}
               >
                  {/* Card Image */}
                  <div className="hotel-card-img-container" style={{ height: "240px", width: "100%" }}>
                    <img 
                      src={coverImg} 
                      alt={hotel.name}
                      className="hotel-card-img"
                    />
                    <button 
                      onClick={(e) => toggleFavorite(e, hotel.id)}
                      style={{
                        position: "absolute",
                        top: "10px",
                        right: "10px",
                        background: "rgba(255,255,255,0.8)",
                        border: "none",
                        borderRadius: "50%",
                        width: "36px",
                        height: "36px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        cursor: "pointer",
                        fontSize: "1.2rem",
                        color: isFavorite ? "#ef4444" : "#9ca3af",
                        transition: "all 0.2s"
                      }}
                    >
                      {isFavorite ? "❤️" : "🤍"}
                    </button>
                  </div>
                  {/* Card Body */}
                  <div style={{ padding: "0.85rem 1rem", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                    <h3 style={{ fontSize: "1.15rem", margin: "0 0 0.25rem 0", color: "var(--foreground)", lineHeight: "1.3" }}>{hotel.name}</h3>
                    <p style={{ color: "var(--secondary-foreground)", fontSize: "var(--text-sm)", margin: "0 0 0.5rem 0" }}>
                      📍 {(() => {
                        const toTitleCase = (s: string) => s.toLowerCase().replace(/\b\w/g, (c: string) => c.toUpperCase());
                        const city = hotel.city || hotel.location || "";
                        const district = hotel.district || "";
                        return (district ? `${toTitleCase(district)}, ` : '') + toTitleCase(city);
                      })()}
                    </p>
                    
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
                      {reviewCount > 0 ? (
                        <>
                          <span style={{ color: "#FBBF24", fontSize: "1rem" }}>⭐ {avgRating}</span>
                          <span style={{ color: "var(--secondary-foreground)", fontSize: "0.75rem" }}>({reviewCount} reviews)</span>
                        </>
                      ) : (
                        <span style={{ color: "var(--secondary-foreground)", fontSize: "0.75rem" }}>No ratings yet</span>
                      )}
                    </div>

                    <div style={{ margin: "0 0 0.75rem 0", color: "var(--foreground)", display: "flex", alignItems: "baseline", gap: "0.25rem" }}>
                      {bestOffer ? (
                        <>
                          <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)", fontWeight: "normal" }}>Starting from</span>
                          <span style={{ fontSize: "1.1rem", fontWeight: "bold" }}>${bestOffer.price}</span>
                          <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)", fontWeight: "normal" }}>/ {bestOffer.label}</span>
                        </>
                      ) : (
                        <span style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>No rooms available</span>
                      )}
                    </div>

                    <div style={{ marginTop: "auto" }}>
                      <button className="btn btn-primary" style={{ width: "100%", padding: "0.6rem", fontSize: "0.9rem", fontWeight: "bold" }}>
                        View Details
                      </button>
                    </div>
                </div>
               </Link>
            )
          })}
        </div>
      )}
    </section>
  )
}
