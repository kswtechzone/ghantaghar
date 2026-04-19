import React, { useState } from "react";
import ConfirmationModal from "@/components/ConfirmationModal";

export default function AdminArchivedDataTab({
  allVendors,
  archivedHotels,
  loading,
  handleRestoreVendor,
  fetchArchivedHotels,
  fetchVendors
}: {
  allVendors: any[];
  archivedHotels: any[];
  loading: boolean;
  handleRestoreVendor: (vendorId: string) => void;
  fetchArchivedHotels: () => void;
  fetchVendors: () => void;
}) {
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  }>({ isOpen: false, title: "", message: "", onConfirm: () => {} });

  return (
    <>
      <ConfirmationModal
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText={confirmConfig.confirmText}
        isDestructive={confirmConfig.isDestructive}
      />
      <div className="animate-fade-in">
      <h2 style={{ marginBottom: "1.5rem" }}>📦 Unified Platform Archive</h2>
      
      {/* Archived Vendors Section */}
      <div style={{ marginBottom: "3rem" }}>
        <h3 style={{ marginBottom: "1rem" }}>🏢 Archived Vendor Profiles</h3>
        {allVendors.filter(v => v.isArchived).length === 0 ? (
          <p style={{ color: "var(--secondary-foreground)", fontSize: "0.9rem" }}>No archived vendor profiles.</p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {allVendors.filter(v => v.isArchived).map(vendor => (
              <div key={vendor.id} style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary-alpha)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <strong>{vendor.businessName}</strong>
                  <div style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>{vendor.user?.email} • Archived on {vendor.archivedAt ? new Date(vendor.archivedAt).toLocaleDateString() : 'N/A'}</div>
                </div>
                <button onClick={() => handleRestoreVendor(vendor.id)} className="btn btn-outline" style={{ fontSize: "0.75rem" }}>Restore Account</button>
              </div>
            ))}
          </div>
        )}
      </div>

      <h3 style={{ marginBottom: "1rem" }}>🏨 Archived / Suspended Hotels</h3>
      <p style={{ color: "var(--secondary-foreground)", marginBottom: "1.5rem" }}>
        These hotels have been suspended and are no longer visible to guests. 
      </p>
      {loading ? <p>Loading archived data...</p> : archivedHotels.length === 0 ? (
        <p style={{ textAlign: "center", padding: "1.5rem", color: "var(--secondary-foreground)" }}>No archived hotels found.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          {archivedHotels.map((hotel: any) => (
            <div key={hotel.id} style={{ padding: "1.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", borderLeft: "4px solid var(--destructive)" }}>
              {/* Header */}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1rem" }}>
                <div>
                  <h3 style={{ margin: "0 0 0.25rem 0" }}>{hotel.name}</h3>
                  <p style={{ margin: 0, color: "var(--secondary-foreground)", fontSize: "0.875rem" }}>
                    📍 {hotel.street ? `${hotel.street}, ` : ''}{hotel.city}, {hotel.district ? `${hotel.district}, ` : ''}{hotel.country}
                  </p>
                  <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.8rem", color: "var(--secondary-foreground)" }}>
                    🏢 Vendor: {hotel.vendor?.user?.name || "Unknown"} ({hotel.vendor?.user?.email || "N/A"})
                  </p>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <span style={{ padding: "0.25rem 0.75rem", fontSize: "0.75rem", fontWeight: "bold", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)" }}>SUSPENDED</span>
                  <button onClick={() => {
                    setConfirmConfig({
                      isOpen: true,
                      title: "Restore Hotel",
                      message: "Are you sure you want to restore this hotel?",
                      confirmText: "Restore",
                      isDestructive: false,
                      onConfirm: () => {
                        fetch(`/api/admin/hotels/${hotel.id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ status: "APPROVED" })
                        }).then(() => { fetchArchivedHotels(); fetchVendors(); });
                      }
                    });
                  }} className="btn btn-outline" style={{ padding: "0.25rem 0.75rem", fontSize: "0.75rem" }}>Restore Hotel</button>
                </div>
              </div>

              <p style={{ marginBottom: "1rem" }}>{hotel.description}</p>

              {/* Quick Stats */}
              <div style={{ display: "flex", gap: "1.5rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
                <div style={{ padding: "0.5rem 1rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", fontSize: "0.85rem" }}>
                  <strong>{hotel.rooms?.length || 0}</strong> Rooms
                </div>
                <div style={{ padding: "0.5rem 1rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", fontSize: "0.85rem" }}>
                  <strong>{hotel.bookings?.length || 0}</strong> Bookings
                </div>
                <div style={{ padding: "0.5rem 1rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", fontSize: "0.85rem" }}>
                  <strong>{hotel.reviews?.length || 0}</strong> Reviews
                </div>
                <div style={{ padding: "0.5rem 1rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", fontSize: "0.85rem" }}>
                  <strong>{hotel.images?.length || 0}</strong> Photos
                </div>
              </div>

              {/* Rooms */}
              {hotel.rooms && hotel.rooms.length > 0 && (
                <details style={{ marginBottom: "1rem" }}>
                  <summary style={{ cursor: "pointer", fontWeight: "bold", marginBottom: "0.5rem" }}>🛏️ Rooms ({hotel.rooms.length})</summary>
                  <div style={{ display: "grid", gap: "0.5rem", paddingLeft: "1rem" }}>
                    {hotel.rooms.map((room: any) => (
                      <div key={room.id} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <strong>{room.title}</strong>
                          <span style={{ fontSize: "0.75rem", padding: "0.15rem 0.5rem", borderRadius: "var(--radius)", backgroundColor: "var(--accent)", color: "white" }}>{room.category}</span>
                        </div>
                        <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>{room.description}</p>
                        {room.pricing && (
                          <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem", fontSize: "0.8rem", flexWrap: "wrap" }}>
                            {room.pricing.price3hr && <span>3hr: ${room.pricing.price3hr}</span>}
                            {room.pricing.price6hr && <span>6hr: ${room.pricing.price6hr}</span>}
                            {room.pricing.price12hr && <span>12hr: ${room.pricing.price12hr}</span>}
                            {room.pricing.price24hr && <span>24hr: ${room.pricing.price24hr}</span>}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </details>
              )}

              {/* Bookings */}
              {hotel.bookings && hotel.bookings.length > 0 && (
                <details style={{ marginBottom: "1rem" }}>
                  <summary style={{ cursor: "pointer", fontWeight: "bold", marginBottom: "0.5rem" }}>📝 Bookings ({hotel.bookings.length})</summary>
                  <div style={{ display: "grid", gap: "0.5rem", paddingLeft: "1rem" }}>
                    {hotel.bookings.map((booking: any) => (
                      <div key={booking.id} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: "0.85rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                          <span><strong>{booking.user?.name}</strong> ({booking.user?.email})</span>
                          <span style={{
                            padding: "0.15rem 0.5rem",
                            borderRadius: "var(--radius)",
                            fontSize: "0.7rem",
                            fontWeight: "bold",
                            backgroundColor: booking.status === "ACCEPTED" ? "var(--success)" : booking.status === "REJECTED" ? "var(--destructive)" : "var(--accent)",
                            color: "white"
                          }}>{booking.status}</span>
                        </div>
                        <p style={{ margin: "0.25rem 0 0 0", color: "var(--secondary-foreground)" }}>
                          Room: {booking.room?.title} • {booking.duration}hr • ${booking.totalPrice} • {new Date(booking.checkIn).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </details>
              )}

              {/* Reviews */}
              {hotel.reviews && hotel.reviews.length > 0 && (
                <details style={{ marginBottom: "1rem" }}>
                  <summary style={{ cursor: "pointer", fontWeight: "bold", marginBottom: "0.5rem" }}>⭐ Reviews ({hotel.reviews.length})</summary>
                  <div style={{ display: "grid", gap: "0.5rem", paddingLeft: "1rem" }}>
                    {hotel.reviews.map((rev: any) => (
                      <div key={rev.id} style={{ padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                        <div style={{ display: "flex", justifyContent: "space-between" }}>
                          <strong style={{ fontSize: "0.85rem" }}>
                            <span style={{ color: "#FBBF24" }}>★</span> {rev.rating}/5 — {rev.user?.name || "Guest"}
                          </strong>
                          <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)" }}>{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.85rem", fontStyle: "italic" }}>"{rev.comment || "No comment"}"</p>
                      </div>
                    ))}
                  </div>
                </details>
              )}

              {/* Gallery */}
              {hotel.images && hotel.images.length > 0 && (
                <details>
                  <summary style={{ cursor: "pointer", fontWeight: "bold", marginBottom: "0.5rem" }}>🖼️ Gallery ({hotel.images.length} photos)</summary>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: "0.5rem", paddingLeft: "1rem" }}>
                    {hotel.images.map((img: any) => (
                      <div key={img.id} style={{ height: "70px", borderRadius: "6px", overflow: "hidden", border: "1px solid var(--border)" }}>
                        <img src={img.imageUrl} alt="Gallery" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      </div>
                    ))}
                  </div>
                </details>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
    </>
  );
}
