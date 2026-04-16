import React from "react";
import { UserVerificationRow } from "./AdminSharedComponents";

export default function AdminVerificationsTab({
  verifications,
  loading,
  refreshAllData
}: {
  verifications: any[];
  loading: boolean;
  refreshAllData: () => void;
}) {
  return (
    <>
      <h2>Pending User Verifications</h2>
      {loading ? <p>Loading...</p> : (
        <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          {verifications.length === 0 ? <p style={{ color: "var(--secondary-foreground)" }}>No pending verifications found.</p> : (
            verifications.map(doc => (
              <UserVerificationRow 
                key={doc.id} 
                doc={doc} 
                onUpdate={refreshAllData} 
              />
            ))
          )}
        </div>
      )}
    </>
  );
}
