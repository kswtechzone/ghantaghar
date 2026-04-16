import React from "react";

export default function UserBookingsTab({
  bookings,
  bookingFilter,
  setBookingFilter,
  processingPayment,
  handlePayment
}: {
  bookings: any[];
  bookingFilter: string;
  setBookingFilter: (filter: string) => void;
  processingPayment: string | null;
  handlePayment: (id: string) => void;
}) {
  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
        <h2 style={{ margin: 0 }}>My Bookings</h2>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          {["ALL", "CURRENT", "FUTURE", "PAST"].map((filterOpt) => (
            <button
              key={filterOpt}
              onClick={() => setBookingFilter(filterOpt)}
              className={`btn ${bookingFilter === filterOpt ? "btn-primary" : "btn-outline"}`}
              style={{ padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}
            >
              {filterOpt === "ALL" ? "All" : filterOpt === "CURRENT" ? "Current" : filterOpt === "FUTURE" ? "Future" : "Past"}
            </button>
          ))}
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        {(() => {
          let result = [...bookings];
          
          if (bookingFilter !== "ALL") {
            result = result.filter((b: any) => {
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
            return <p style={{ color: "var(--secondary-foreground)" }}>You have no {bookingFilter !== "ALL" ? bookingFilter.toLowerCase() : ""} bookings yet.</p>;
          }

          return result.map((b: any) => (
            <div key={b.id} className="compact-list-item">
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: "0 0 0.5rem 0" }}>{b.room?.hotel?.name} - {b.room?.title}</h4>
                <p style={{ margin: "0 0 0.25rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
                  📅 {new Date(b.startTime).toLocaleString()} • {b.durationType}
                </p>
                <p style={{ margin: 0, fontSize: "0.875rem" }}>
                  <strong>ID:</strong> {b.id}
                </p>
              </div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.5rem", flexShrink: 0 }}>
                <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                  <span style={{
                    padding: "0.25rem 0.75rem",
                    borderRadius: "1rem",
                    fontSize: "0.75rem",
                    fontWeight: "bold",
                    backgroundColor: b.status === "ACCEPTED" ? "var(--success)" : b.status === "REJECTED" ? "var(--destructive)" : "var(--secondary)",
                    color: b.status === "PENDING" ? "var(--foreground)" : "white"
                  }}>
                    {b.status} {b.paymentStatus === "PAID" && "• PAID"}
                  </span>
                  <span className="btn btn-outline" style={{ pointerEvents: "none" }}>${b.totalPrice}</span>
                </div>

                {b.status?.toUpperCase() === "REJECTED" && b.rejectionReason && (
                  <p style={{ margin: 0, fontSize: "0.75rem", color: "var(--destructive)", fontWeight: 500 }}>
                    Reason: {b.rejectionReason}
                  </p>
                )}

                {b.status?.toUpperCase() === "ACCEPTED" && (!b.paymentStatus || b.paymentStatus?.toUpperCase() === "UNPAID") && (
                  <button
                    onClick={() => handlePayment(b.id)}
                    disabled={processingPayment === b.id}
                    className="btn btn-primary"
                    style={{
                      padding: "0.5rem 1.5rem",
                      fontSize: "0.875rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem",
                      boxShadow: "var(--shadow-sm)"
                    }}
                  >
                    {processingPayment === b.id ? (
                      "Processing..."
                    ) : (
                      <>
                        <span style={{ fontSize: "1.1rem" }}>💳</span> Make a Payment
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ));
        })()}
      </div>
    </div>
  );
}
