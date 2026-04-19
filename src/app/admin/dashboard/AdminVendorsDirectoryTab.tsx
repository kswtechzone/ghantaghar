import React from "react";

export default function AdminVendorsDirectoryTab({
  allVendors,
  vendorStatusFilter,
  setUserVendorStatusFilter
}: {
  allVendors: any[];
  vendorStatusFilter: string;
  setUserVendorStatusFilter: (status: string) => void;
}) {
  return (
    <div className="animate-fade-in">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <h2>Vendor Directory</h2>
          <p style={{ color: "var(--secondary-foreground)", margin: 0 }}>List of all business partners and their registration status.</p>
        </div>
        <div>
          <label style={{ fontSize: "0.75rem", fontWeight: "bold", display: "block", marginBottom: "0.25rem" }}>Approval Status</label>
           <select className="input" style={{ width: "150px", height: "35px", padding: "0 0.5rem" }} value={vendorStatusFilter} onChange={e => setUserVendorStatusFilter(e.target.value)}>
              <option value="ALL">All Status</option>
              <option value="PENDING">Pending</option>
              <option value="APPROVED">Approved</option>
              <option value="REJECTED">Rejected</option>
           </select>
        </div>
      </div>
      
      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "700px" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid var(--border)", textAlign: "left" }}>
              <th style={{ padding: "1rem" }}>Business Name</th>
              <th style={{ padding: "1rem" }}>Owner</th>
              <th style={{ padding: "1rem" }}>Properties</th>
              <th style={{ padding: "1rem" }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {allVendors
              .filter(v => vendorStatusFilter === "ALL" || v.approvalStatus === vendorStatusFilter)
              .map(v => (
              <tr key={v.id} style={{ borderBottom: "1px solid var(--border)" }}>
                <td style={{ padding: "1rem" }}>
                  <div style={{ fontWeight: 600 }}>{v.businessName}</div>
                </td>
                <td style={{ padding: "1rem" }}>
                  <div style={{ fontWeight: 500 }}>{v.user?.name}</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>{v.user?.email}</div>
                  <div style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)", marginTop: "0.25rem" }}>
                    {v.user?.phone ? `${v.user.phoneCode || ""} ${v.user.phone}` : "No contact info"}
                  </div>
                </td>
                <td style={{ padding: "1rem" }}>
                  {v.hotels?.length || 0} Property
                </td>
                <td style={{ padding: "1rem" }}>
                  <span style={{ 
                    padding: "0.25rem 0.5rem", borderRadius: "1rem", fontSize: "0.75rem", fontWeight: "bold",
                    backgroundColor: v.approvalStatus === "APPROVED" ? "var(--success)" : v.approvalStatus === "PENDING" ? "var(--accent)" : "var(--destructive)",
                    color: "white"
                  }}>{v.approvalStatus}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
