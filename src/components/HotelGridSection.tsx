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
    let url = `/api/hotels?location=${encodeURIComponent(activeTab)}`;
    if (sort) url += `&sort=${sort}`;
    
    fetch(url)
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) {
          setHotels(data.slice(0, 3)); // Only show top 3 for the grid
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
    <section className="container" style={{ padding: "4rem 1rem", paddingBottom: "2rem" }}>
      <h2 style={{ fontSize: "2rem", marginBottom: "1.5rem" }}>{title}</h2>
      
      {/* Tabs */}
      <div style={{ display: "flex", gap: "2rem", borderBottom: "1px solid var(--border)", marginBottom: "2rem" }}>
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              padding: "0.5rem 0",
              fontSize: "1.2rem",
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
        <div style={{ 
          display: "grid", 
          gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", 
          gap: "2rem" 
        }}>
          {hotels.map(hotel => {
            // Find lowest hourly rate to display (3hrs base)
            let lowestHourlyRate = 0;
            if (hotel.rooms?.length > 0) {
              const rates = hotel.rooms.map((r:any) => r.pricing?.price3hr && r.pricing.price3hr > 0 ? r.pricing.price3hr : 999999);
              const min = Math.min(...rates);
              if (min !== 999999) lowestHourlyRate = min;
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
              <Link href={`/hotel/${hotel.id}`} key={hotel.id} style={{ textDecoration: "none", color: "inherit", maxWidth: "380px" }}>
                <div style={{ 
                  borderRadius: "16px", 
                  overflow: "hidden", 
                  border: "1px solid var(--border)",
                  boxShadow: "var(--shadow-sm)",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  backgroundColor: "var(--card)",
                  display: "flex",
                  flexDirection: "column",
                  height: "100%"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "var(--shadow-md)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                }}
                >
                  {/* Card Image */}
                  <div style={{ 
                    height: "240px", 
                    width: "100%", 
                    position: "relative",
                    background: `url(${coverImg}) center/cover no-repeat` 
                  }}>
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
                  <div style={{ padding: "1.5rem", display: "flex", flexDirection: "column", flexGrow: 1 }}>
                    <h3 style={{ fontSize: "1.4rem", margin: "0 0 0.25rem 0", color: "var(--foreground)" }}>{hotel.name}</h3>
                    <p style={{ color: "var(--secondary-foreground)", fontSize: "0.95rem", margin: "0 0 0.5rem 0" }}>
                      📍 {hotel.district ? `${hotel.district}, ` : ''}{hotel.city || hotel.location}
                    </p>
                    
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                      {reviewCount > 0 ? (
                        <>
                          <span style={{ color: "#FBBF24", fontSize: "1.2rem" }}>⭐ {avgRating}</span>
                          <span style={{ color: "var(--secondary-foreground)", fontSize: "0.85rem" }}>({reviewCount} reviews)</span>
                        </>
                      ) : (
                        <span style={{ color: "var(--secondary-foreground)", fontSize: "0.9rem" }}>No ratings yet</span>
                      )}
                    </div>

                    <div style={{ fontSize: "1.1rem", fontWeight: "bold", margin: "0 0 1.5rem 0", color: "var(--foreground)" }}>
                      {lowestHourlyRate > 0 ? `Starting from $${lowestHourlyRate} / 3 hrs` : "No rooms available"}
                    </div>

                    <div style={{ marginTop: "auto" }}>
                      <button className="btn btn-primary" style={{ width: "100%", padding: "0.75rem", fontSize: "1rem", fontWeight: "bold" }}>
                        View Rooms & Hourly Rates
                      </button>
                    </div>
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
