import React from "react";

export default function VendorBookingsTab({
  bookingFilter,
  setBookingFilter,
  searchBookingId,
  setSearchBookingId,
  loadingBookings,
  fetchBookings,
  bookings,
  activeRejectBookingId,
  setActiveRejectBookingId,
  rejectReasonType,
  setRejectReasonType,
  rejectReasonText,
  setRejectReasonText,
  handleUpdateBookingStatus
}: {
  bookingFilter: string;
  setBookingFilter: (filter: string) => void;
  searchBookingId: string;
  setSearchBookingId: (id: string) => void;
  loadingBookings: boolean;
  fetchBookings: () => void;
  bookings: any[];
  activeRejectBookingId: string | null;
  setActiveRejectBookingId: (id: string | null) => void;
  rejectReasonType: string;
  setRejectReasonType: (reason: string) => void;
  rejectReasonText: string;
  setRejectReasonText: (text: string) => void;
  handleUpdateBookingStatus: (bookingId: string, status: string, reason?: string) => Promise<void>;
}) {
  return (
    <div className="card">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
        <h2 style={{ margin: 0 }}>Incoming Bookings</h2>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
          <button onClick={() => fetchBookings()} className="btn btn-outline" style={{ padding: "0.4rem 0.8rem", fontSize: "0.85rem", display: "flex", alignItems: "center", gap: "0.4rem" }}>
            🔄 Refresh
          </button>
          <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
            {["ALL", "NEW", "CURRENT", "FUTURE", "PAST"].map((filterOpt) => (
              <button
                key={filterOpt}
                onClick={() => setBookingFilter(filterOpt)}
                className={`btn ${bookingFilter === filterOpt ? "btn-primary" : "btn-outline"}`}
                style={{ padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}
              >
                {filterOpt === "ALL" ? "All" : filterOpt === "NEW" ? "New" : filterOpt === "CURRENT" ? "Current" : filterOpt === "FUTURE" ? "Future" : "Past"}
              </button>
            ))}
          </div>
          <input
            type="text"
            className="input"
            placeholder="Search by Booking ID..."
            style={{ width: "220px", marginBottom: 0 }}
            value={searchBookingId}
            onChange={e => setSearchBookingId(e.target.value)}
          />
        </div>
      </div>
      {loadingBookings ? <p>Loading...</p> : bookings.length === 0 ? <p>No bookings yet.</p> : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {(() => {
            let result = bookings.filter(b => b.id.toLowerCase().includes(searchBookingId.toLowerCase()));

            if (bookingFilter !== "ALL") {
              result = result.filter((b: any) => {
                if (bookingFilter === "NEW") {
                  return b.status === "PENDING";
                }

                const now = new Date();
                const start = new Date(b.startTime);
                const durationMatch = b.durationType.match(/\d+/);
                const hours = durationMatch ? parseInt(durationMatch[0], 10) : 0;
                const end = new Date(start.getTime() + hours * 60 * 60 * 1000);

                const isToday =
                  start.getDate() === now.getDate() &&
                  start.getMonth() === now.getMonth() &&
                  start.getFullYear() === now.getFullYear();

                let category = "FUTURE";
                if (isToday || (now >= start && now <= end)) {
                  category = "CURRENT";
                } else if (now > end) {
                  category = "PAST";
                }

                return category === bookingFilter;
              });
            }

            if (bookingFilter === "FUTURE") {
              result.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
            } else {
              result.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
            }

            if (result.length === 0) {
              return <p style={{ color: "var(--secondary-foreground)", textAlign: "center", padding: "2rem" }}>
                No bookings match your current filters.
              </p>;
            }

            return result.map(book => (
              <div key={book.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                <div>
                  <strong>{book.room?.title}</strong> - {book.durationType}
                  <p style={{ margin: "0.25rem 0", color: "var(--secondary-foreground)", fontSize: "0.875rem" }}>
                    Check-in: {new Date(book.startTime).toLocaleString()}
                  </p>
                  <p style={{ margin: 0, fontSize: "0.875rem" }}>
                    <span style={{ fontWeight: 600 }}>Booking ID:</span> <span style={{ fontFamily: "monospace" }}>{book.id}</span>
                  </p>
                  <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.875rem" }}>
                    User: {book.user?.name} | Email: {book.user?.email} | Total: <strong style={{ color: "var(--foreground)" }}>${book.totalPrice}</strong>
                  </p>
                </div>
                <div style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", marginTop: "-0.5rem" }}>
                  {book.status === "PENDING" ? (
                    <>
                      {activeRejectBookingId === book.id ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "flex-end", marginTop: "0.5rem" }}>
                          <select className="input" style={{ width: "220px", fontSize: "0.875rem", padding: "0.25rem 0.5rem", height: "auto" }} value={rejectReasonType} onChange={e => setRejectReasonType(e.target.value)}>
                            <option value="">Select a reason...</option>
                            <option value="No rooms available">No rooms available</option>
                            <option value="We are closed tomorrow">We are closed tomorrow</option>
                            <option value="Maintenance issues">Maintenance issues</option>
                            <option value="Other">Other</option>
                          </select>
                          {rejectReasonType === "Other" && (
                            <input className="input" style={{ width: "220px", fontSize: "0.875rem", padding: "0.25rem 0.5rem" }} placeholder="Type custom reason" value={rejectReasonText} onChange={e => setRejectReasonText(e.target.value)} />
                          )}
                          <div style={{ display: "flex", gap: "0.5rem" }}>
                            <button className="btn btn-outline" style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", color: "var(--foreground)" }} onClick={() => { setActiveRejectBookingId(null); setRejectReasonText(""); setRejectReasonType(""); }}>Cancel</button>
                            <button className="btn" style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", backgroundColor: "var(--destructive)", color: "white" }} onClick={() => {
                              const finalPayload = rejectReasonType === "Other" ? rejectReasonText : rejectReasonType;
                              handleUpdateBookingStatus(book.id, "REJECTED", finalPayload);
                              setActiveRejectBookingId(null);
                              setRejectReasonText("");
                              setRejectReasonType("");
                            }}>Confirm Reject</button>
                          </div>
                        </div>
                      ) : (
                        <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                          <button className="btn btn-outline" style={{ color: "var(--success)", borderColor: "var(--success)" }} onClick={() => handleUpdateBookingStatus(book.id, "ACCEPTED")}>Accept</button>
                          <button className="btn btn-outline" style={{ color: "var(--destructive)", borderColor: "var(--destructive)" }} onClick={() => { setActiveRejectBookingId(book.id); setRejectReasonType(""); setRejectReasonText(""); }}>Reject</button>
                        </div>
                      )}
                    </>
                  ) : book.status === "CANCEL_REQUESTED" ? (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "flex-end", marginTop: "0.5rem" }}>
                      <span style={{
                        padding: "0.3rem 0.6rem",
                        borderRadius: "var(--radius)",
                        fontSize: "0.875rem",
                        fontWeight: "bold",
                        backgroundColor: "#f59e0b",
                        color: "white"
                      }}>
                        CANCEL REQUESTED
                      </span>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button 
                          className="btn btn-outline" 
                          style={{ color: "var(--success)", borderColor: "var(--success)", padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}
                          onClick={() => handleUpdateBookingStatus(book.id, "CANCELLED")}
                        >
                          Approve Cancel
                        </button>
                        <button 
                          className="btn btn-outline" 
                          style={{ color: "var(--destructive)", borderColor: "var(--destructive)", padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}
                          onClick={() => handleUpdateBookingStatus(book.id, "ACCEPTED")}
                        >
                          Deny Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.25rem", marginTop: "0.5rem" }}>
                      <span style={{
                        padding: "0.3rem 0.6rem",
                        borderRadius: "var(--radius)",
                        fontSize: "0.875rem",
                        fontWeight: "bold",
                        backgroundColor: 
                          book.status === "ACCEPTED" ? "var(--success)" : 
                          book.status === "CANCELLED" ? "#6b7280" : 
                          "var(--destructive)",
                        color: "white"
                      }}>
                        {book.status}
                      </span>
                      {book.status === "REJECTED" && book.rejectionReason && (
                        <span style={{ fontSize: "0.75rem", color: "var(--destructive)", maxWidth: "250px", textAlign: "right" }}>
                          Reason: {book.rejectionReason}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ));
          })()}
        </div>
      )}
    </div>
  );
}
