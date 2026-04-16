import React from "react";
import { VendorRow } from "./AdminSharedComponents";

export default function AdminVendorRequestsTab({
  vendors,
  loading,
  refreshAllData,
  fetchArchivedHotels,
  setActiveTab
}: {
  vendors: any[];
  loading: boolean;
  refreshAllData: () => void;
  fetchArchivedHotels: () => void;
  setActiveTab: (tab: string) => void;
}) {
  return (
    <>
      <h2>Vendor & Hotel Requests</h2>
      <p style={{ color: "var(--secondary-foreground)", marginBottom: "1.5rem" }}>Review pending vendor applications and hotel setups.</p>
      {loading && vendors.length === 0 ? <p>Loading...</p> : (
        <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {(() => {
            const filteredVendors = vendors.filter(v => 
              v.approvalStatus === "PENDING" || 
              (v.hotels && v.hotels.some((h: any) => h.status === "PENDING"))
            );
            
            if (filteredVendors.length === 0) {
              return <p style={{ color: "var(--secondary-foreground)" }}>No active registration or property requests.</p>;
            }

            return filteredVendors.map(vendor => (
              <VendorRow 
                key={vendor.id} 
                vendor={vendor} 
                onUpdate={() => {
                  refreshAllData();
                  fetchArchivedHotels();
                }} 
                setActiveTab={setActiveTab} 
              />
            ));
          })()}
        </div>
      )}
    </>
  );
}
