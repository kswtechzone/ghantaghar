"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function SearchContent() {
  const searchParams = useSearchParams();
  const initialLocation = searchParams.get("location") || "";
  
  const [hotels, setHotels] = useState<any[]>([]);
  const [location, setLocation] = useState(initialLocation);
  const [loading, setLoading] = useState(true);
  const [favorites, setFavorites] = useState<string[]>([]);

  const fetchHotels = async (searchLoc?: string) => {
    setLoading(true);
    let url = "/api/hotels";
    if (searchLoc) {
      url += `?location=${encodeURIComponent(searchLoc)}`;
    }
    
    try {
      const res = await fetch(url);
      const data = await res.json();
      if(Array.isArray(data)) setHotels(data);
    } catch(e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchHotels(initialLocation);
    // Fetch user favorites
    fetch("/api/user/favorites")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setFavorites(data);
      }).catch(err => console.error(err));
  }, [initialLocation]);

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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchHotels(location);
  }

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>
      <div style={{ padding: "2rem", backgroundColor: "var(--card)", borderRadius: "var(--radius)", marginBottom: "3rem", border: "1px solid var(--border)"}}>
        <form onSubmit={handleSearch} style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <input 
            type="text" 
            className="input" 
            placeholder="Where do you want to go?" 
            value={location}
            onChange={e => setLocation(e.target.value)}
            style={{ flex: 1, minWidth: "250px" }}
          />
          <button type="submit" className="btn btn-primary">Search Rooms</button>
        </form>
      </div>

      <h2 style={{ marginBottom: "2rem" }}>Available Hotels</h2>

      {loading ? <p>Loading hotels...</p> : (
        <div style={{ display: "grid", gap: "2rem", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))" }}>
          {hotels.length === 0 ? <p>No hotels found in {location || 'this area'}.</p> : (
            hotels.map(hotel => {
              const coverImg = hotel.coverImage || hotel.images?.[0]?.imageUrl || hotel.rooms?.[0]?.images?.[0]?.imageUrl || null;
              const isFavorite = favorites.includes(hotel.id);
              
              let avgRating = 0;
              let reviewCount = 0;
              if (hotel.reviews && hotel.reviews.length > 0) {
                const sum = hotel.reviews.reduce((acc: number, cur: any) => acc + cur.rating, 0);
                avgRating = Number((sum / hotel.reviews.length).toFixed(1));
                reviewCount = hotel.reviews.length;
              }

              return (
              <Link href={`/hotel/${hotel.id}`} key={hotel.id} style={{ textDecoration: "none", color: "inherit", maxWidth: "380px" }}>
                <div className="card" style={{ 
                  display: "flex", 
                  flexDirection: "column", 
                  padding: 0, 
                  overflow: "hidden", 
                  position: "relative",
                  transition: "transform 0.2s, box-shadow 0.2s",
                  height: "100%"
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = "translateY(-4px)";
                  e.currentTarget.style.boxShadow = "var(--shadow-md)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "translateY(0)";
                  e.currentTarget.style.boxShadow = "var(--shadow-sm)";
                }}>
                  <div style={{ 
                    height: "200px", 
                    background: coverImg ? `url(${coverImg}) center/cover no-repeat` : "var(--secondary)", 
                    display: "flex", 
                    alignItems: "center", 
                    justifyContent: "center",
                    position: "relative"
                  }}>
                    {!coverImg && <span style={{ fontSize: "3rem", opacity: 0.5 }}>🏨</span>}
                    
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
                        transition: "all 0.2s",
                        zIndex: 10
                      }}
                    >
                      {isFavorite ? "❤️" : "🤍"}
                    </button>
                  </div>
                  <div style={{ padding: "1.5rem", flex: 1, display: "flex", flexDirection: "column" }}>
                    <h3 style={{ margin: "0 0 0.5rem 0" }}>{hotel.name}</h3>
                    <p style={{ margin: "0 0 0.5rem 0", color: "var(--secondary-foreground)", fontSize: "0.875rem", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                      📍 {hotel.location || (hotel.city ? `${hotel.city}, ${hotel.country}` : '')}
                    </p>
                    
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "1rem" }}>
                      {reviewCount > 0 ? (
                        <>
                          <span style={{ color: "#FBBF24", fontSize: "1rem" }}>⭐ {avgRating}</span>
                          <span style={{ color: "var(--secondary-foreground)", fontSize: "0.85rem" }}>({reviewCount} reviews)</span>
                        </>
                      ) : (
                        <span style={{ color: "var(--secondary-foreground)", fontSize: "0.85rem" }}>No ratings yet</span>
                      )}
                    </div>
                    
                    <div style={{ marginTop: "auto", borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
                      <p style={{ margin: "0 0 1rem 0", fontSize: "0.875rem", fontWeight: 500 }}>
                        {hotel.rooms?.length || 0} Rooms Available
                      </p>
                      <span className="btn btn-outline" style={{ width: "100%", textAlign: "center", display: "block" }}>
                        View Property
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            )})
          )}
        </div>
      )}
    </div>
  );
}

export default function Search() {
  return (
    <Suspense fallback={<div>Loading Search...</div>}>
      <SearchContent />
    </Suspense>
  )
}
