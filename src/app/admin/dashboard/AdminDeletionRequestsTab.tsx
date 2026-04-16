import React from "react";
import { VendorRow } from "./AdminSharedComponents";

export default function AdminDeletionRequestsTab({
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
      <h2>Profile Deletion Requests</h2>
      <p style={{ color: "var(--secondary-foreground)", marginBottom: "1.5rem" }}>Review and process requests from verified vendors to permanently archive their profiles.</p>
      {loading && vendors.length === 0 ? <p>Loading...</p> : (
        <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {(() => {
            const filteredVendors = vendors.filter(v => v.deletionRequest === true);
            
            if (filteredVendors.length === 0) {
              return <p style={{ color: "var(--secondary-foreground)" }}>No pending account deletion requests.</p>;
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
