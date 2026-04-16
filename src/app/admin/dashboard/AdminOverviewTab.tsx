import React from "react";

export default function AdminOverviewTab({
  analyticsData,
  loading,
  setActiveTab,
  hasMounted,
  isMobile
}: {
  analyticsData: any;
  loading: boolean;
  setActiveTab: (tab: string) => void;
  hasMounted: boolean;
  isMobile: boolean;
}) {
  return (
    <div className="animate-fade-in">
      <h2 style={{ marginBottom: "2rem" }}>Platform Overview & Analytics</h2>
      
      {loading && !analyticsData ? <p>Loading Analytics...</p> : (
        <>
          {/* Detailed KPI Cards */}
          <div style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", 
            gap: "1.5rem",
            marginBottom: "3rem"
          }}>
            {/* Users & Vendors */}
            <div style={{ padding: "1.5rem", borderRadius: "var(--radius)", backgroundColor: "rgba(59, 130, 246, 0.05)", border: "1px solid var(--border)" }}>
              <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)", fontWeight: "bold", textTransform: "uppercase" }}>Global Accounts</span>
              <h2 style={{ margin: "0.5rem 0 0.5rem 0", fontSize: "2rem" }}>{analyticsData?.counts?.users?.total || 0} Total</h2>
              <div style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>
                👤 {analyticsData?.counts?.users?.customers || 0} Customers • 🏢 {analyticsData?.counts?.activeVendors || 0} Active Vendors
              </div>
            </div>

            {/* Inventory Stats */}
            <div style={{ padding: "1.5rem", borderRadius: "var(--radius)", backgroundColor: "rgba(34, 197, 94, 0.05)", border: "1px solid var(--border)" }}>
              <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)", fontWeight: "bold", textTransform: "uppercase" }}>Live Inventory</span>
              <h2 style={{ margin: "0.5rem 0 0.5rem 0", fontSize: "2rem" }}>{analyticsData?.counts?.hotels?.live || 0} Hotels</h2>
              <div style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>
                ⏳ {analyticsData?.counts?.hotels?.pending || 0} Pending • 🚫 {analyticsData?.counts?.hotels?.suspended || 0} Suspended
              </div>
            </div>

            {/* Revenue Split */}
            <div style={{ padding: "1.5rem", borderRadius: "var(--radius)", backgroundColor: "rgba(22, 163, 74, 0.08)", border: "1px solid rgba(22, 163, 74, 0.2)" }}>
              <span style={{ fontSize: "0.75rem", color: "#16a34a", fontWeight: "bold", textTransform: "uppercase" }}>Collected Revenue</span>
              <h2 style={{ margin: "0.5rem 0 0.5rem 0", fontSize: "2rem", color: "#15803d" }}>${analyticsData?.revenue?.actual?.toLocaleString() || 0}</h2>
              <div style={{ fontSize: "0.85rem", color: "#16a34a" }}>
                ✅ Actual Earnings (Paid)
              </div>
            </div>

            <div style={{ padding: "1.5rem", borderRadius: "var(--radius)", backgroundColor: "rgba(245, 158, 11, 0.08)", border: "1px solid rgba(245, 158, 11, 0.2)" }}>
              <span style={{ fontSize: "0.75rem", color: "#d97706", fontWeight: "bold", textTransform: "uppercase" }}>Projected Revenue</span>
              <h2 style={{ margin: "0.5rem 0 0.5rem 0", fontSize: "2rem", color: "#b45309" }}>${analyticsData?.revenue?.projected?.toLocaleString() || 0}</h2>
              <div style={{ fontSize: "0.85rem", color: "#d97706" }}>
                ⏳ Expected (Unpaid Stays)
              </div>
            </div>

            <div onClick={() => setActiveTab("BLOGS")} style={{ padding: "1.5rem", borderRadius: "var(--radius)", backgroundColor: "rgba(168, 85, 247, 0.05)", border: "1px solid var(--border)", cursor: "pointer" }} className="hoverable-card">
              <span style={{ fontSize: "0.75rem", color: "#9333ea", fontWeight: "bold", textTransform: "uppercase" }}>Platform Content</span>
              <h2 style={{ margin: "0.5rem 0 0.5rem 0", fontSize: "2rem", color: "#7e22ce" }}>{analyticsData?.counts?.blogs || 0} Articles</h2>
              <div style={{ fontSize: "0.85rem", color: "#9333ea" }}>
                ✍️ Published Blog Posts
              </div>
            </div>
          </div>

          {/* Pending Actions & Activity Feed */}
          <div style={{ display: "grid", gridTemplateColumns: (hasMounted && isMobile) ? "1fr" : "300px 1fr", gap: "2.5rem" }}>
            {/* Task Sidebar */}
            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Administrative Tasks</h3>
              
              <div onClick={() => { setActiveTab("VERIFICATIONS"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="card hoverable-card" style={{ padding: "1.25rem", cursor: "pointer", borderLeft: analyticsData?.pendingActions?.verifications > 0 ? "4px solid var(--primary)" : "4px solid var(--border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 600 }}>ID Verifications</span>
                  <span style={{ 
                    backgroundColor: analyticsData?.pendingActions?.verifications > 0 ? "var(--primary)" : "var(--secondary)", 
                    color: "white", padding: "0.15rem 0.6rem", borderRadius: "100px", fontSize: "0.75rem" 
                  }}>{analyticsData?.pendingActions?.verifications || 0}</span>
                </div>
                <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.8rem", color: "var(--secondary-foreground)" }}>Docs awaiting identity check</p>
              </div>

              <div onClick={() => { setActiveTab("VENDORS"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="card hoverable-card" style={{ padding: "1.25rem", cursor: "pointer", borderLeft: analyticsData?.counts?.hotels?.pending > 0 ? "4px solid #f59e0b" : "4px solid var(--border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 600 }}>Pending Setups</span>
                  <span style={{ 
                    backgroundColor: analyticsData?.counts?.hotels?.pending > 0 ? "#f59e0b" : "var(--secondary)", 
                    color: "white", padding: "0.15rem 0.6rem", borderRadius: "100px", fontSize: "0.75rem" 
                  }}>{analyticsData?.counts?.hotels?.pending || 0}</span>
                </div>
                <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.8rem", color: "var(--secondary-foreground)" }}>New vendors and hotels</p>
              </div>

              <div onClick={() => { setActiveTab("DELETIONS"); window.scrollTo({ top: 0, behavior: "smooth" }); }} className="card hoverable-card" style={{ padding: "1.25rem", cursor: "pointer", borderLeft: analyticsData?.pendingActions?.deletions > 0 ? "4px solid #dc2626" : "4px solid var(--border)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontWeight: 600, color: "#dc2626" }}>Deletion Requests</span>
                  <span style={{ 
                    backgroundColor: analyticsData?.pendingActions?.deletions > 0 ? "#dc2626" : "var(--secondary)", 
                    color: "white", padding: "0.15rem 0.6rem", borderRadius: "100px", fontSize: "0.75rem" 
                  }}>{analyticsData?.pendingActions?.deletions || 0}</span>
                </div>
                <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.8rem", color: "var(--secondary-foreground)" }}>Sensitive offboarding tasks</p>
              </div>
            </div>

            {/* Recent Activity */}
            <div>
              <h3 style={{ marginBottom: "1.5rem", fontSize: "1.1rem" }}>Recent Dashboard Activity</h3>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {analyticsData?.recentActivities?.map((item: any) => (
                  <div key={item.id} style={{ 
                    padding: "1.25rem", 
                    borderRadius: "var(--radius)", 
                    border: "1px solid var(--border)",
                    display: "flex",
                    alignItems: "center",
                    gap: "1.25rem",
                    backgroundColor: "var(--card)"
                  }}>
                    <div style={{ 
                      width: "48px", 
                      height: "48px", 
                      borderRadius: "12px", 
                      display: "flex", 
                      alignItems: "center", 
                      justifyContent: "center",
                      backgroundColor: item.type === "BOOKING" ? "rgba(59, 130, 246, 0.08)" : "rgba(168, 85, 247, 0.08)",
                      fontSize: "1.4rem"
                    }}>
                      {item.type === "BOOKING" ? "📅" : "🏢"}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                        <strong style={{ fontSize: "1rem" }}>{item.title}</strong>
                        <span style={{ fontSize: "0.8rem", color: "var(--secondary-foreground)" }}>{new Date(item.date).toLocaleDateString()}</span>
                      </div>
                      <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.9rem", color: "var(--secondary-foreground)" }}>{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
