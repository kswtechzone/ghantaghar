import React, { useState } from "react";
import ConfirmationModal from "@/components/ConfirmationModal";

export function VendorRow({ vendor, onUpdate, setActiveTab }: { vendor: any, onUpdate: () => void, setActiveTab: (tab: string) => void }) {
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  }>({ isOpen: false, title: "", message: "", onConfirm: () => {} });

  const hotel = vendor.hotels && vendor.hotels[0];

  const submitStatus = async (status: string) => {
    if (status === "REJECTED" && !feedback.trim()) {
      alert("Please provide feedback when rejecting a vendor application.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/vendors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendorId: vendor.id, approvalStatus: status, adminFeedback: feedback })
      });
      if(res.ok) {
        if (status === "APPROVED" && hotel) {
           await fetch(`/api/admin/hotels/${hotel.id}`, {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ status: "APPROVED" })
           });
        }
        onUpdate();
      }
    } catch(err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleHotelUpdate = async (payload: any) => {
    if (!hotel) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/hotels/${hotel.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        onUpdate();
        if (payload.status === "SUSPENDED") {
          setActiveTab("ARCHIVED_HOTELS");
        }
      }
    } catch(err) { console.error(err); }
    setLoading(false);
  };

  const handleApproveDeletion = () => {
    if (!hotel) return;
    setConfirmConfig({
      isOpen: true,
      title: "Archive Property",
      message: "Are you sure you want to archive this hotel? It will be hidden from public listings and moved to the Archived Hotels tab.",
      confirmText: "Archive",
      isDestructive: true,
      onConfirm: async () => {
        setLoading(true);
        try {
          const res = await fetch(`/api/admin/hotels/${hotel.id}`, { method: "DELETE" });
          if (res.ok) {
            onUpdate();
            setActiveTab("ARCHIVED_HOTELS");
          }
        } catch(err) { console.error(err); }
        setLoading(false);
      }
    });
  };

  const handleVendorDeletion = (approve: boolean) => {
    const action = approve ? "permanently archive" : "reject the deletion request for";
    setConfirmConfig({
      isOpen: true,
      title: approve ? "Approve Deletion" : "Reject Deletion",
      message: `Are you sure you want to ${action} this vendor account?`,
      confirmText: approve ? "Archive" : "Reject",
      isDestructive: true,
      onConfirm: async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/admin/vendors", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              vendorId: vendor.id, 
              approveDeletion: approve, 
              rejectDeletion: !approve,
              adminFeedback: feedback 
            })
          });
          if (res.ok) {
            onUpdate();
            if (approve) setActiveTab("ARCHIVED_HOTELS");
          }
        } catch(err) { console.error(err); }
        setLoading(false);
      }
    });
  };

  return (
    <>
      <ConfirmationModal
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText={confirmConfig.confirmText}
        isDestructive={confirmConfig.isDestructive}
      />
      <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)"}}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ flex: "1 1 300px" }}>
          <h4 style={{ margin: "0 0 0.25rem 0", fontSize: "1.25rem" }}>{vendor.businessName}</h4>
          <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
            Owner: {vendor.user?.name} ({vendor.user?.email}) • {vendor.user?.phone ? `${vendor.user.phoneCode || ""} ${vendor.user.phone}` : "No phone"}
            {vendor.user?.isVerified ? (
              <span style={{ color: "var(--success)", fontSize: "0.75rem", fontWeight: "bold", marginLeft: "0.5rem" }}>✅ ID Verified</span>
            ) : (
              <span style={{ color: "#f59e0b", fontSize: "0.75rem", fontWeight: "bold", marginLeft: "0.5rem" }}>⚠️ ID Pending</span>
            )}
          </p>
          
          {vendor.deletionRequest && (
            <div style={{ marginTop: "1rem", padding: "1rem", backgroundColor: "#fef2f2", border: "1px solid #fee2e2", borderRadius: "var(--radius)" }}>
               <h5 style={{ margin: "0 0 0.5rem 0", color: "#991b1b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                 🛑 Account Deletion Requested
               </h5>
               <p style={{ fontSize: "0.875rem", color: "#b91c1c", marginBottom: "1rem" }}>
                 The vendor has requested to archive their entire profile and all associated data.
               </p>
               <div style={{ display: "flex", gap: "0.5rem" }}>
                 <button disabled={loading} onClick={() => handleVendorDeletion(true)} className="btn" style={{ backgroundColor: "#dc2626", color: "white", padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}>
                   Approve & Archive Account
                 </button>
                 <button disabled={loading} onClick={() => handleVendorDeletion(false)} className="btn btn-outline" style={{ color: "#dc2626", borderColor: "#dc2626", padding: "0.4rem 0.8rem", fontSize: "0.8rem" }}>
                   Reject Request
                 </button>
               </div>
            </div>
          )}
          
          {hotel && (
            <div style={{ marginTop: "1rem", padding: "1rem", background: "var(--secondary)", borderRadius: "10px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <h5 style={{ margin: "0 0 0.5rem 0", fontSize: "1rem" }}>Property: {hotel.name}</h5>
                  <p style={{ fontSize: "0.85rem", margin: "0 0 0.5rem 0", color: "var(--foreground)"}}>
                    📍 {hotel.street ? `${hotel.street}, ` : ''}{hotel.city}, {hotel.country}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                   <span style={{ fontSize: "0.75rem", fontWeight: "bold" }}>Status:</span>
                   <select 
                     className="input" 
                     style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", height: "auto" }}
                     value={hotel.status || "PENDING"}
                     onChange={(e) => handleHotelUpdate({ status: e.target.value })}
                   >
                     <option value="PENDING">Pending</option>
                     <option value="APPROVED">Approved</option>
                     <option value="SUSPENDED">Suspended</option>
                   </select>
                </div>
              </div>

                <div style={{ margin: "1rem 0", display: "flex", justifyContent: "flex-end" }}>
                  <button onClick={handleApproveDeletion} className="btn btn-outline" style={{ color: "var(--destructive)", borderColor: "var(--destructive)", padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}>Suspend Property</button>
                </div>

              <div style={{ display: "flex", gap: "1rem", fontSize: "0.85rem", marginTop: "0.5rem" }}>
                {hotel.registrationDoc ? (
                  <a href={hotel.registrationDoc} target="_blank" rel="noreferrer" style={{ color: "var(--primary)", fontWeight: "bold" }}>📄 View Registration Doc</a>
                ) : <span style={{ color: "var(--destructive)" }}>Missing Registration</span>}
                
                {hotel.coverImage ? (
                  <a href={hotel.coverImage} target="_blank" rel="noreferrer" style={{ color: "var(--primary)", fontWeight: "bold" }}>🖼️ View Cover Photo</a>
                ) : <span style={{ color: "var(--destructive)" }}>Missing Photo</span>}
                
                {hotel.googleMapsLink && (
                  <a href={hotel.googleMapsLink} target="_blank" rel="noreferrer" style={{ color: "var(--primary)", fontWeight: "bold" }}>🗺️ Google Maps</a>
                )}
              </div>
            </div>
          )}
        </div>
        
        <div style={{ flex: "1 1 300px", display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "flex-end" }}>
          {vendor.approvalStatus === "PENDING" && (
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              <textarea 
                placeholder="Review comments / rejection reason (visible to vendor)" 
                className="input" 
                rows={2} 
                value={feedback} 
                onChange={(e) => setFeedback(e.target.value)} 
              />
              <div style={{ display: "flex", gap: "0.5rem", alignSelf: "flex-end" }}>
                <button disabled={loading} onClick={() => submitStatus("APPROVED")} className="btn" style={{ backgroundColor: "var(--success)", color: "white" }}>Approve Setup</button>
                <button disabled={loading} onClick={() => submitStatus("REJECTED")} className="btn btn-outline" style={{ color: "var(--destructive)", borderColor: "var(--destructive)" }}>Reject</button>
              </div>
            </div>
          )}
        </div>
        </div>
      </div>
    </>
  );
}

export function UserVerificationRow({ doc, onUpdate }: { doc: any, onUpdate: () => void }) {
  const [loading, setLoading] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  }>({ isOpen: false, title: "", message: "", onConfirm: () => {} });

  const handleAction = (status: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "Confirm Action",
      message: `Are you sure you want to ${status.toLowerCase()} this document?`,
      confirmText: status === "APPROVED" ? "Approve" : "Reject",
      isDestructive: status === "REJECTED",
      onConfirm: async () => {
        setLoading(true);
        try {
          const res = await fetch("/api/admin/verifications", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ documentId: doc.id, status })
          });
          if (res.ok) {
            onUpdate();
          } else {
            const data = await res.json();
            alert("Failed to update verification: " + data.error);
          }
        } catch (err: any) {
          console.error(err);
          alert("Error: " + err.message);
        }
        setLoading(false);
      }
    });
  };

  return (
    <>
      <ConfirmationModal
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText={confirmConfig.confirmText}
        isDestructive={confirmConfig.isDestructive}
      />
      <div style={{ padding: "1.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "var(--card)" }}>
      <div>
        <h4 style={{ margin: "0 0 0.5rem 0" }}>{doc.user?.name}</h4>
        <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
          {doc.user?.email} • {doc.user?.phone ? `${doc.user.phoneCode || ""} ${doc.user.phone}` : "No phone"} • Role: {doc.user?.role}
        </p>
        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
          <span style={{ fontSize: "0.875rem", fontWeight: "bold", color: "var(--primary)" }}>Type: {doc.documentType}</span>
          <a href={doc.documentUrl} target="_blank" rel="noreferrer" style={{ fontSize: "0.875rem", color: "var(--primary)", textDecoration: "underline" }}>
            📄 View Document
          </a>
        </div>
      </div>
      <div style={{ display: "flex", gap: "0.5rem" }}>
        <button 
          disabled={loading} 
          onClick={() => handleAction("APPROVED")} 
          className="btn" 
          style={{ backgroundColor: "var(--success)", color: "white", padding: "0.5rem 1rem", fontSize: "0.875rem" }}
        >
          Approve
        </button>
        <button 
          disabled={loading} 
          onClick={() => handleAction("REJECTED")} 
          className="btn btn-outline" 
          style={{ color: "var(--destructive)", borderColor: "var(--destructive)", padding: "0.5rem 1rem", fontSize: "0.875rem" }}
        >
          Reject
        </button>
      </div>
    </div>
    </>
  );
}
