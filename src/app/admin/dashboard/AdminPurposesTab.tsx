import React from "react";

export default function AdminPurposesTab({
  purposes,
  newPurpose,
  setNewPurpose,
  handleCreatePurpose,
  handleDeletePurpose
}: {
  purposes: any[];
  newPurpose: string;
  setNewPurpose: (name: string) => void;
  handleCreatePurpose: () => void;
  handleDeletePurpose: (id: string) => void;
}) {
  return (
    <>
      <h2>Stay Purposes</h2>
      <p style={{ color: "var(--secondary-foreground)", marginBottom: "2rem" }}>
        Define global stay categories that Vendors can support and Users can search by.
      </p>

      <div style={{ maxWidth: "500px" }}>
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2rem" }}>
          <input 
            className="input" 
            placeholder="e.g., Couple Friendly" 
            value={newPurpose} 
            onChange={e => setNewPurpose(e.target.value)} 
          />
          <button className="btn btn-primary" onClick={handleCreatePurpose}>Add Purpose</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
          {purposes.map(p => (
            <div key={p.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)" }}>
              <span style={{ fontWeight: 600 }}>{p.name}</span>
              <button onClick={() => handleDeletePurpose(p.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", fontSize: "1.2rem" }}>&times;</button>
            </div>
          ))}
          {purposes.length === 0 && <p style={{ color: "var(--secondary-foreground)" }}>No purposes defined yet.</p>}
        </div>
      </div>
    </>
  );
}
