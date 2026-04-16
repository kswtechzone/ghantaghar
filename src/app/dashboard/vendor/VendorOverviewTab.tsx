import React from "react";

export default function VendorOverviewTab({
  analytics,
  loadingAnalytics,
  fetchAnalytics
}: {
  analytics: any;
  loadingAnalytics: boolean;
  fetchAnalytics: () => void;
}) {
  return (
    <div className="card animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <h2 style={{ margin: 0, fontSize: "1.75rem" }}>Dashboard Overview</h2>
        <button onClick={fetchAnalytics} className="btn btn-outline" style={{ padding: "0.5rem 1rem", fontSize: "0.875rem" }}>
          🔄 Refresh Data
        </button>
      </div>

      {loadingAnalytics ? (
        <p style={{ color: "var(--secondary-foreground)" }}>Loading analytics...</p>
      ) : analytics ? (
        <>
          {/* Top Level Key Metrics */}
          <div className="metric-card-grid">
            <div className="metric-box hoverable-card" style={{ background: "linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)" }}>
              <h3>Total Earnings</h3>
              <p className="metric-value">
                ${(analytics?.totalEarnings || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>

            <div className="metric-box hoverable-card" style={{
              background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)"
            }}>
              <h3>Accepted Bookings</h3>
              <p className="metric-value" style={{ color: "var(--success)" }}>
                {analytics?.acceptedBookings || 0}
              </p>
            </div>

            <div className="metric-box hoverable-card" style={{
              background: "linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(245, 158, 11, 0.05) 100%)"
            }}>
              <h3>Pending Requests</h3>
              <p className="metric-value" style={{ color: "#F59E0B" }}>
                {analytics?.pendingBookings || 0}
              </p>
            </div>
          </div>

          {/* Secondary Info Line */}
          <div className="secondary-grid">
            <div style={{ padding: "0.75rem 1rem", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600 }}>Total Life Time Bookings</span>
              <span style={{ fontSize: "1rem", fontWeight: "bold" }}>{analytics?.totalBookings || 0}</span>
            </div>
            <div style={{ padding: "0.75rem 1rem", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600 }}>Total Properties Active</span>
              <span style={{ fontSize: "1rem", fontWeight: "bold" }}>{analytics?.totalHotels || 0}</span>
            </div>
            <div style={{ padding: "0.75rem 1rem", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600 }}>Total Rooms</span>
              <span style={{ fontSize: "1rem", fontWeight: "bold" }}>{analytics?.totalRooms || 0}</span>
            </div>
            <div style={{ padding: "0.75rem 1rem", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <span style={{ fontWeight: 600 }}>Published Blogs</span>
              <span style={{ fontSize: "1rem", fontWeight: "bold" }}>{analytics?.blogsCount || 0}</span>
            </div>
          </div>

          {(analytics?.unfulfilledBookings || 0) > 0 && (
            <div style={{ padding: "1rem", borderRadius: "var(--radius)", border: "1px dashed var(--destructive)", color: "var(--destructive)", background: "rgba(239, 68, 68, 0.05)", fontSize: "0.875rem" }}>
              <strong>Note:</strong> You have {analytics?.unfulfilledBookings || 0} cancelled or rejected bookings historically.
            </div>
          )}

        </>
      ) : (
        <p style={{ color: "var(--destructive)" }}>Failed to load analytics.</p>
      )}
    </div>
  );
}
