import React from "react";
import Link from "next/link";

export default function UserSavedHotelsTab({ savedHotels }: { savedHotels: any[] }) {
  return (
    <div className="animate-fade-in">
      <h2 style={{ marginBottom: "1.5rem" }}>Saved Hotels</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "1.5rem" }}>
        {savedHotels.length === 0 ? (
          <p style={{ color: "var(--secondary-foreground)" }}>You haven't saved any hotels yet.</p>
        ) : (
          savedHotels.map((hotel: any) => (
            <Link href={`/hotel/${hotel.id}`} key={hotel.id} style={{ textDecoration: "none", color: "inherit" }}>
              <div className="hoverable-card" style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden", display: "flex", flexDirection: "column", height: "100%" }}>
                <div style={{ height: "150px", background: `url(${hotel.coverImage || "/images/hero.png"}) center/cover no-repeat` }} />
                <div style={{ padding: "1rem", flex: 1 }}>
                  <h4 style={{ margin: "0 0 0.5rem 0" }}>{hotel.name}</h4>
                  <p style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>📍 {hotel.city}, {hotel.country}</p>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
