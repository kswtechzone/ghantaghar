import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";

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
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const itemsPerPage = 10;

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [bookingFilter, searchBookingId]);

  // Filtering Logic
  let filteredBookings = bookings.filter(b => b.id.toLowerCase().includes(searchBookingId.toLowerCase()));

  if (bookingFilter !== "ALL") {
    filteredBookings = filteredBookings.filter((b: any) => {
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

  // Sorting
  if (bookingFilter === "FUTURE") {
    filteredBookings.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
  } else {
    filteredBookings.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
  }

  // Pagination Logic
  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage);
  const paginatedBookings = filteredBookings.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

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
      {loadingBookings ? <p>Loading...</p> : filteredBookings.length === 0 ? <p>No bookings yet.</p> : (
        <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          {paginatedBookings.map(book => (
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
                  User: <button 
                    onClick={() => setSelectedUser({ ...book.user, attachedDocument: book.attachedDocument })} 
                    className="btn-link" 
                    style={{ padding: 0, border: "none", background: "none", color: "var(--primary)", textDecoration: "underline", cursor: "pointer", fontWeight: "bold" }}
                  >
                    {book.user?.name}
                  </button> | Email: {book.user?.email} | Total: <strong style={{ color: "var(--foreground)" }}>${book.totalPrice}</strong>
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
          ))}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div style={{ 
              display: "flex", 
              justifyContent: "center", 
              alignItems: "center", 
              gap: "1rem", 
              marginTop: "2rem",
              padding: "1rem",
              borderTop: "1px solid var(--border)"
            }}>
              <button 
                className="btn btn-outline" 
                disabled={currentPage === 1} 
                onClick={() => { setCurrentPage(prev => Math.max(prev - 1, 1)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                style={{ opacity: currentPage === 1 ? 0.5 : 1, cursor: currentPage === 1 ? "not-allowed" : "pointer" }}
              >
                Previous
              </button>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                  <button 
                    key={page}
                    onClick={() => { setCurrentPage(page); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    className={`btn ${currentPage === page ? "btn-primary" : "btn-outline"}`}
                    style={{ 
                      minWidth: "40px", 
                      padding: "0.4rem", 
                      fontSize: "0.85rem",
                      fontWeight: currentPage === page ? "bold" : "normal"
                    }}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button 
                className="btn btn-outline" 
                disabled={currentPage === totalPages} 
                onClick={() => { setCurrentPage(prev => Math.min(prev + 1, totalPages)); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                style={{ opacity: currentPage === totalPages ? 0.5 : 1, cursor: currentPage === totalPages ? "not-allowed" : "pointer" }}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}
      {/* User Details Modal */}
      {selectedUser && typeof document !== "undefined" && createPortal(
        <div 
          onClick={() => setSelectedUser(null)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            backdropFilter: "blur(8px)",
            zIndex: 100000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            boxSizing: "border-box",
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="card animate-fade-in" 
            style={{
              width: "100%",
              maxWidth: "500px",
              maxHeight: "calc(100vh - 2rem)",
              overflowY: "auto",
              padding: "2.5rem 1.5rem",
              backgroundColor: "var(--card)",
              borderRadius: "2rem",
              border: "1px solid var(--border)",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
              boxSizing: "border-box",
              position: "relative",
            }}
          >
            <button 
              onClick={() => setSelectedUser(null)}
              style={{ position: "absolute", top: "1.25rem", right: "1.25rem", background: "none", border: "none", fontSize: "1.5rem", cursor: "pointer", color: "var(--secondary-foreground)", zIndex: 10 }}
            >
              ✕
            </button>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1rem", marginBottom: "2rem" }}>
              <div style={{ width: "100px", height: "100px", borderRadius: "50%", overflow: "hidden", border: "3px solid var(--primary)" }}>
                {selectedUser.image ? (
                  <img src={selectedUser.image} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                ) : (
                  <div style={{ backgroundColor: "var(--secondary)", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem" }}>
                    {selectedUser.name?.charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <h2 style={{ margin: 0 }}>{selectedUser.name}</h2>
              <p style={{ margin: 0, color: "var(--secondary-foreground)" }}>{selectedUser.email}</p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <label style={{ fontSize: "0.75rem", fontWeight: "bold", textTransform: "uppercase", color: "var(--secondary-foreground)" }}>Address</label>
                <p style={{ margin: "0.25rem 0", fontSize: "1rem" }}>{selectedUser.address || "Not provided"}</p>
              </div>
              {!selectedUser.isVerified && (
                <div>
                  <label style={{ fontSize: "0.75rem", fontWeight: "bold", textTransform: "uppercase", color: "var(--secondary-foreground)" }}>Date of Birth</label>
                  <p style={{ margin: "0.25rem 0", fontSize: "1rem" }}>
                    {selectedUser.dateOfBirth && !isNaN(new Date(selectedUser.dateOfBirth).getTime()) 
                      ? new Date(selectedUser.dateOfBirth).toLocaleDateString() 
                      : "Not provided"}
                  </p>
                </div>
              )}

              {selectedUser.attachedDocument && (
                <div>
                  <label style={{ fontSize: "0.75rem", fontWeight: "bold", textTransform: "uppercase", color: "var(--secondary-foreground)" }}>Booking Attachment</label>
                  <div style={{ marginTop: "0.5rem" }}>
                    <a 
                      href={selectedUser.attachedDocument} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn btn-outline"
                      style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", fontSize: "0.875rem" }}
                    >
                      📄 View Booking Document
                    </a>
                  </div>
                </div>
              )}

              {selectedUser.documents && selectedUser.documents.length > 0 && (
                <div>
                  <label style={{ fontSize: "0.75rem", fontWeight: "bold", textTransform: "uppercase", color: "var(--secondary-foreground)" }}>Verification Documents</label>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", marginTop: "0.5rem" }}>
                    {selectedUser.documents.map((doc: any) => (
                      <a 
                        key={doc.id}
                        href={doc.documentUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="btn btn-outline"
                        style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.875rem" }}
                      >
                        <span>📄 {doc.documentType}</span>
                        <span style={{ fontSize: "0.7rem", opacity: 0.7 }}>{doc.verificationStatus}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button 
              onClick={() => setSelectedUser(null)} 
              className="btn btn-primary" 
              style={{ width: "100%", marginTop: "2rem" }}
            >
              Close
            </button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
