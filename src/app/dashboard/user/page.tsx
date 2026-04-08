"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState("BOOKINGS");
  const [bookings, setBookings] = useState<any[]>([]);
  const [savedHotels, setSavedHotels] = useState<any[]>([]);

  useEffect(() => {
    if (activeTab === "BOOKINGS") {
      fetch("/api/bookings")
        .then(res => res.json())
        .then(data => {
          if(Array.isArray(data)) setBookings(data);
        });
    } else if (activeTab === "SAVED") {
      fetch("/api/user/favorites?expanded=true")
        .then(res => res.json())
        .then(data => {
          if(Array.isArray(data)) setSavedHotels(data);
        });
    }
  }, [activeTab]);

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>
      <h1 style={{ marginBottom: "2rem" }}>My Dashboard</h1>

      <div style={{ display: "grid", gap: "2rem", gridTemplateColumns: "1fr 2fr" }}>
        
        {/* Sidebar / Profile menu */}
        <div className="card">
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "1rem" }}>
            <li>
              <button 
                onClick={() => setActiveTab("BOOKINGS")}
                className={activeTab === "BOOKINGS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "BOOKINGS" ? "" : "none" }}
              >
                My Bookings
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("SAVED")}
                className={activeTab === "SAVED" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "SAVED" ? "" : "none" }}
              >
                Saved Hotels
              </button>
            </li>
            <li><button className="btn btn-outline" style={{ width: "100%", justifyContent: "flex-start", border: "none" }}>Verify ID</button></li>
          </ul>
        </div>

        {/* Content */}
        <div className="card">
          {activeTab === "BOOKINGS" && (
            <>
              <h2>Recent Bookings</h2>
              <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1rem" }}>
                {bookings.length === 0 ? (
                  <p style={{ color: "var(--secondary-foreground)" }}>You have no bookings yet.</p>
                ) : (
                  bookings.map((b: any) => (
                    <div key={b.id} style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)"}}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <h4 style={{ margin: "0 0 0.5rem 0" }}>{b.room?.hotel?.name} - {b.room?.title}</h4>
                          <p style={{ margin: "0 0 0.25rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
                            {new Date(b.startTime).toLocaleString()} • {b.durationType}
                          </p>
                          <p style={{ margin: 0, fontSize: "0.875rem" }}>
                            <strong style={{ fontWeight: 600 }}>Booking ID:</strong> <span style={{ fontFamily: "monospace" }}>{b.id}</span>
                          </p>
                        </div>
                        <div style={{ display: "flex", gap: "1rem", alignItems: "flex-start" }}>
                          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.25rem" }}>
                            <span style={{ 
                              padding: "0.25rem 0.5rem", 
                              borderRadius: "var(--radius)", 
                              fontSize: "0.75rem", 
                              fontWeight: "bold",
                              backgroundColor: b.status === "ACCEPTED" ? "var(--success)" : b.status === "REJECTED" ? "var(--destructive)" : "var(--secondary)", 
                              color: b.status === "PENDING" ? "var(--foreground)" : "white" 
                            }}>
                              {b.status}
                            </span>
                            {b.status === "REJECTED" && (
                              <span style={{ fontSize: "0.75rem", color: "var(--destructive)", maxWidth: "200px", textAlign: "right" }}>
                                <strong style={{ fontWeight: 600 }}>Reason:</strong> {b.rejectionReason || "Cancelled by the vendor."}
                              </span>
                            )}
                          </div>
                          <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "flex-end" }}>
                            <span className="btn btn-outline" style={{ padding: "0.25rem 0.75rem", pointerEvents: "none" }}>${b.totalPrice}</span>
                            {b.status === "ACCEPTED" && (
                              <button 
                                className="btn btn-primary" 
                                style={{ padding: "0.25rem 0.75rem", fontSize: "0.75rem", marginTop: "0.25rem" }}
                                onClick={() => alert(`Proceeding to payment for Booking ID: ${b.id}. Total amount: $${b.totalPrice}`)}
                              >
                                Make Payment
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          )}

          {activeTab === "SAVED" && (
            <>
              <h2>Saved Hotels</h2>
              <div style={{ marginTop: "1.5rem", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: "1.5rem" }}>
                {savedHotels.length === 0 ? (
                  <p style={{ color: "var(--secondary-foreground)" }}>You haven't saved any hotels yet.</p>
                ) : (
                  savedHotels.map((hotel: any) => {
                    const coverImg = hotel.coverImage || "/images/hero.png";
                    return (
                      <Link href={`/hotel/${hotel.id}`} key={hotel.id} style={{ textDecoration: "none", color: "inherit" }}>
                        <div style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden", display: "flex", flexDirection: "column", height: "100%" }}>
                          <div style={{ height: "150px", background: `url(${coverImg}) center/cover no-repeat` }} />
                          <div style={{ padding: "1rem", display: "flex", flexDirection: "column", flex: 1 }}>
                            <h4 style={{ margin: "0 0 0.5rem 0", fontSize: "1.1rem" }}>{hotel.name}</h4>
                            <p style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", marginBottom: "1rem" }}>
                              📍 {hotel.location || (hotel.city ? `${hotel.city}, ${hotel.country}` : "Location not specified")}
                            </p>
                            <div style={{ marginTop: "auto" }}>
                              <span className="btn btn-outline" style={{ width: "100%", padding: "0.5rem", fontSize: "0.875rem" }}>
                                View Property
                              </span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    )
                  })
                )}
              </div>
            </>
          )}
        </div>

      </div>
    </div>
  );
}
