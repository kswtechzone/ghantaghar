"use client";

import { useEffect, useState, Suspense } from "react";
import ManageBlogsTab from "@/components/ManageBlogsTab";
import { useSearchParams } from "next/navigation";

function TabSync({ onTabChange }: { onTabChange: (t: string) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) onTabChange(tab.toUpperCase());
  }, [searchParams, onTabChange]);
  return null;
}

function VendorRow({ vendor, onUpdate }: { vendor: any, onUpdate: () => void }) {
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  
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
        // If approving vendor, auto-approve hotel for convenience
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
      if(res.ok) onUpdate();
    } catch(err) { console.error(err); }
    setLoading(false);
  };

  const handleApproveDeletion = async () => {
    if (!hotel) return;
    if (!confirm("Are you sure you want to suspend this hotel? It will be archived and hidden from public listings.")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/hotels/${hotel.id}`, { method: "DELETE" });
      if(res.ok) onUpdate();
    } catch(err) { console.error(err); }
    setLoading(false);
  };

  return (
    <div style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)"}}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ flex: "1 1 300px" }}>
          <h4 style={{ margin: "0 0 0.25rem 0", fontSize: "1.25rem" }}>{vendor.businessName}</h4>
          <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
            Owner: {vendor.user?.name} ({vendor.user?.email})
          </p>
          <span style={{ 
            display: "inline-block", 
            marginTop: "0.5rem",
            padding: "0.15rem 0.5rem", 
            fontSize: "0.75rem", 
            fontWeight: "bold",
            borderRadius: "var(--radius)",
            backgroundColor: vendor.approvalStatus === "PENDING" ? "var(--accent)" : 
                             vendor.approvalStatus === "APPROVED" ? "var(--success)" : "var(--destructive)",
            color: "white"
          }}>
            {vendor.approvalStatus}
          </span>
          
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

              {hotel.deletionRequest ? (
                <div style={{ margin: "1rem 0", padding: "0.75rem", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                   <span><strong>⚠️ Deletion Requested</strong> by Vendor</span>
                   <div style={{ display: "flex", gap: "0.5rem" }}>
                     <button onClick={handleApproveDeletion} className="btn" style={{ backgroundColor: "white", color: "var(--destructive)", padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}>Approve & Suspend</button>
                     <button onClick={() => handleHotelUpdate({ rejectDeletionRequest: true })} className="btn btn-outline" style={{ color: "white", borderColor: "white", padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}>Reject Request</button>
                   </div>
                </div>
              ) : (
                <div style={{ margin: "1rem 0", display: "flex", justifyContent: "flex-end" }}>
                  <button onClick={handleApproveDeletion} className="btn btn-outline" style={{ color: "var(--destructive)", borderColor: "var(--destructive)", padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}>Suspend Property</button>
                </div>
              )}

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
  );
}

function UserVerificationRow({ doc, onUpdate }: { doc: any, onUpdate: () => void }) {
  const [loading, setLoading] = useState(false);

  const handleAction = async (status: string) => {
    if (!confirm(`Are you sure you want to ${status.toLowerCase()} this document?`)) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/verifications", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ documentId: doc.id, status })
      });
      if (res.ok) onUpdate();
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  return (
    <div style={{ padding: "1.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "var(--card)" }}>
      <div>
        <h4 style={{ margin: "0 0 0.5rem 0" }}>{doc.user?.name}</h4>
        <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
          {doc.user?.email} • Role: {doc.user?.role}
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
  );
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("OVERVIEW"); // OVERVIEW, VENDORS, ALL_USERS, ALL_VENDORS, LOCATIONS, AMENITIES, PURPOSES
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [vendors, setVendors] = useState<any[]>([]); // This is for registrations/pending
  const [allVendors, setAllVendors] = useState<any[]>([]); // This is the full directory
  const [users, setUsers] = useState<any[]>([]);
  const [verifications, setVerifications] = useState<any[]>([]);

  // Filter States
  const [userRoleFilter, setUserRoleFilter] = useState("ALL");
  const [userStatusFilter, setUserStatusFilter] = useState("ALL");
  const [vendorStatusFilter, setUserVendorStatusFilter] = useState("ALL");
  const [locations, setLocations] = useState<any[]>([]);
  const [purposes, setPurposes] = useState<any[]>([]);
  const [amenities, setAmenities] = useState<any>({ hotelAmenities: [], roomAmenities: [] });
  const [loading, setLoading] = useState(true);
  const [archivedHotels, setArchivedHotels] = useState<any[]>([]);

  // Forms states
  const [newCountry, setNewCountry] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [newDistrict, setNewDistrict] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newHotelAmenity, setNewHotelAmenity] = useState("");
  const [newRoomAmenity, setNewRoomAmenity] = useState("");
  const [newPurpose, setNewPurpose] = useState("");

  const fetchVendors = async () => {
    setLoading(true);
    const res = await fetch("/api/admin/vendors");
    const data = await res.json();
    if(Array.isArray(data)) setVendors(data);
    setLoading(false);
  };

  const fetchLocations = async () => {
    const res = await fetch("/api/locations");
    const data = await res.json();
    if (Array.isArray(data)) setLocations(data);
  };

  const fetchAmenities = async () => {
    const res = await fetch("/api/amenities");
    const data = await res.json();
    if (data && data.hotelAmenities) setAmenities(data);
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/analytics");
      const data = await res.json();
      if (!data.error) setAnalyticsData(data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/users");
      const data = await res.json();
      if (Array.isArray(data)) setUsers(data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const fetchAllVendors = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/vendors");
      const data = await res.json();
      if (Array.isArray(data)) setAllVendors(data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const fetchArchivedHotels = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/archived-hotels");
      const data = await res.json();
      if (Array.isArray(data)) setArchivedHotels(data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleUnsuspendHotel = async (hotelId: string) => {
    if (!confirm("Are you sure you want to restore this hotel? It will become visible again.")) return;
    try {
      const res = await fetch(`/api/admin/hotels/${hotelId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "APPROVED" })
      });
      if (res.ok) fetchArchivedHotels();
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    // Initial tab sync logic moved to TabSync component


    if (activeTab === "OVERVIEW") fetchAnalytics();
    if (activeTab === "VENDORS") fetchVendors();
    if (activeTab === "ALL_USERS") fetchUsers();
    if (activeTab === "ALL_VENDORS") fetchAllVendors();
    if (activeTab === "VERIFICATIONS") fetchVerifications();
    if (activeTab === "LOCATIONS") fetchLocations();
    if (activeTab === "AMENITIES") fetchAmenities();
    if (activeTab === "PURPOSES") fetchPurposes();
    if (activeTab === "ARCHIVED_HOTELS") fetchArchivedHotels();
  }, [activeTab]);

  const fetchPurposes = async () => {
    const res = await fetch("/api/stay-purposes");
    const data = await res.json();
    if (Array.isArray(data)) setPurposes(data);
  };

  const fetchVerifications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/verifications");
      const data = await res.json();
      if (Array.isArray(data)) setVerifications(data);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  const handleCreatePurpose = async () => {
    if (!newPurpose.trim()) return;
    try {
      const res = await fetch("/api/admin/stay-purposes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newPurpose })
      });
      if (res.ok) {
        fetchPurposes();
        setNewPurpose("");
      } else {
        const data = await res.json();
        alert(data.error || "Failed");
      }
    } catch (err) { console.error(err); }
  };

  const handleDeletePurpose = async (id: string) => {
    if (!confirm("Delete this purpose?")) return;
    try {
      await fetch(`/api/admin/stay-purposes?id=${id}`, { method: "DELETE" });
      fetchPurposes();
    } catch (err) { console.error(err); }
  };

  const handleCreateLocation = async (type: string, payload: any, resetCb: () => void) => {
    try {
      const res = await fetch("/api/admin/locations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, ...payload })
      });
      if (res.ok) {
        fetchLocations();
        resetCb();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create location");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteLocation = async (type: string, id: string) => {
    if(!confirm("Delete this location? This might cause issues if vendors are using it.")) return;
    try {
      await fetch(`/api/admin/locations?type=${type}&id=${id}`, { method: "DELETE" });
      fetchLocations();
    } catch(err) {
      console.error(err);
    }
  };

  const handleCreateAmenity = async (type: string, name: string, resetCb: () => void) => {
    try {
      const res = await fetch("/api/admin/amenities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, name })
      });
      if (res.ok) {
        fetchAmenities();
        resetCb();
      } else {
        const data = await res.json();
        alert(data.error || "Failed to create amenity");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAmenity = async (type: string, id: string) => {
    if(!confirm("Delete this amenity?")) return;
    try {
      await fetch(`/api/admin/amenities?type=${type}&id=${id}`, { method: "DELETE" });
      fetchAmenities();
    } catch(err) {
      console.error(err);
    }
  };

  const currentCountryObj = locations.find(c => c.id === selectedCountry);
  const currentDistrictObj = currentCountryObj?.districts?.find((d: any) => d.id === selectedDistrict);

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>
      <Suspense fallback={null}>
        <TabSync onTabChange={setActiveTab} />
      </Suspense>
      <h1 style={{ marginBottom: "2rem" }}>Admin Dashboard</h1>

      {/* Compute counts */}
      {(() => {
        const pendingVendors = vendors.filter(v => v.approvalStatus === "PENDING").length;
        const hotelRequests = vendors.reduce((acc, v) => acc + (v.hotels?.filter((h: any) => h.status === "PENDING").length || 0), 0);
        const deletionRequests = vendors.reduce((acc, v) => acc + (v.hotels?.filter((h: any) => h.deletionRequest === true).length || 0), 0);
        
        const totalRequests = pendingVendors + hotelRequests + deletionRequests;
      })()}

      <div style={{ display: "grid", gap: "2rem", gridTemplateColumns: "1fr 3fr" }}>
        <div className="card">
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "1rem", padding: 0 }}>
            <li>
              <button 
                onClick={() => setActiveTab("OVERVIEW")}
                className={activeTab === "OVERVIEW" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "OVERVIEW" ? "" : "none" }}>
                📊 Platform Overview
              </button>
            </li>
            <li style={{ borderTop: "1px solid var(--border)", paddingTop: "1rem" }}>
              <button 
                onClick={() => setActiveTab("VENDORS")}
                className={activeTab === "VENDORS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "space-between", border: activeTab === "VENDORS" ? "" : "none" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>🔔 Vendor Requests</span>
                {(() => {
                  const pendingCount = vendors.filter(v => 
                    v.approvalStatus === "PENDING" || 
                    (v.hotels && v.hotels.some((h: any) => h.status === "PENDING" || h.deletionRequest === true))
                  ).length;
                  if (pendingCount > 0) {
                    return (
                      <span style={{ 
                        backgroundColor: "var(--destructive)", 
                        color: "white", 
                        borderRadius: "1rem", 
                        padding: "0.1rem 0.5rem", 
                        fontSize: "0.65rem", 
                        fontWeight: "bold" 
                      }}>
                        {pendingCount}
                      </span>
                    );
                  }
                  return null;
                })()}
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("ALL_USERS")}
                className={activeTab === "ALL_USERS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "ALL_USERS" ? "" : "none" }}>
                👥 All Platform Users
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("ALL_VENDORS")}
                className={activeTab === "ALL_VENDORS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "ALL_VENDORS" ? "" : "none" }}>
                🏢 Vendor Directory
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("VERIFICATIONS")}
                className={activeTab === "VERIFICATIONS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "VERIFICATIONS" ? "" : "none" }}>
                🛡️ User Verifications
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("LOCATIONS")}
                className={activeTab === "LOCATIONS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "LOCATIONS" ? "" : "none" }}>
                Manage Locations
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("AMENITIES")}
                className={activeTab === "AMENITIES" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "AMENITIES" ? "" : "none" }}>
                Platform Amenities
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("PURPOSES")}
                className={activeTab === "PURPOSES" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "PURPOSES" ? "" : "none" }}>
                🛡️ Stay Purposes
              </button>
            </li>
            <li style={{ marginTop: "1rem" }}>
              <button 
                onClick={() => setActiveTab("BLOGS")}
                className={activeTab === "BLOGS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "BLOGS" ? "" : "none" }}>
                Manage Blogs
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("ARCHIVED_HOTELS")}
                className={activeTab === "ARCHIVED_HOTELS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "ARCHIVED_HOTELS" ? "" : "none" }}>
                📦 Archived Hotels
              </button>
            </li>
          </ul>
        </div>

        <div className="card" style={{ minHeight: "600px" }}>
          {activeTab === "OVERVIEW" && (
            <div className="animate-fade-in">
              <h2 style={{ marginBottom: "2rem" }}>Platform Analytics</h2>
              
              {loading && !analyticsData ? <p>Loading Analytics...</p> : (
                <>
                  {/* KPI Cards */}
                  <div style={{ 
                    display: "grid", 
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", 
                    gap: "1.5rem",
                    marginBottom: "3rem"
                  }}>
                    <div style={{ padding: "1.5rem", borderRadius: "var(--radius)", backgroundColor: "rgba(59, 130, 246, 0.1)", border: "1px solid rgba(59, 130, 246, 0.2)" }}>
                      <span style={{ fontSize: "0.875rem", color: "var(--primary)", fontWeight: "bold", textTransform: "uppercase" }}>Total Users</span>
                      <h2 style={{ margin: "0.5rem 0 0 0", fontSize: "2.25rem" }}>{analyticsData?.counts?.users || 0}</h2>
                    </div>
                    <div style={{ padding: "1.5rem", borderRadius: "var(--radius)", backgroundColor: "rgba(168, 85, 247, 0.1)", border: "1px solid rgba(168, 85, 247, 0.2)" }}>
                      <span style={{ fontSize: "0.875rem", color: "#a855f7", fontWeight: "bold", textTransform: "uppercase" }}>Vendors</span>
                      <h2 style={{ margin: "0.5rem 0 0 0", fontSize: "2.25rem" }}>{analyticsData?.counts?.vendors || 0}</h2>
                    </div>
                    <div style={{ padding: "1.5rem", borderRadius: "var(--radius)", backgroundColor: "rgba(34, 197, 94, 0.1)", border: "1px solid rgba(34, 197, 94, 0.2)" }}>
                      <span style={{ fontSize: "0.875rem", color: "var(--success)", fontWeight: "bold", textTransform: "uppercase" }}>Approved Hotels</span>
                      <h2 style={{ margin: "0.5rem 0 0 0", fontSize: "2.25rem" }}>{analyticsData?.counts?.hotels?.approved || 0}</h2>
                      <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)" }}>{analyticsData?.counts?.hotels?.pending || 0} pending</span>
                    </div>
                    <div style={{ padding: "1.5rem", borderRadius: "var(--radius)", backgroundColor: "rgba(245, 158, 11, 0.1)", border: "1px solid rgba(245, 158, 11, 0.2)" }}>
                      <span style={{ fontSize: "0.875rem", color: "#f59e0b", fontWeight: "bold", textTransform: "uppercase" }}>Total Revenue</span>
                      <h2 style={{ margin: "0.5rem 0 0 0", fontSize: "2.25rem" }}>${analyticsData?.revenue?.total?.toLocaleString() || 0}</h2>
                    </div>
                  </div>

                  {/* Recent Activity Feed */}
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))", gap: "2.5rem" }}>
                    <div>
                      <h3 style={{ marginBottom: "1.25rem" }}>Recent Activity</h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                        {analyticsData?.recentActivities?.map((item: any) => (
                          <div key={item.id} style={{ 
                            padding: "1rem", 
                            borderRadius: "var(--radius)", 
                            border: "1px solid var(--border)",
                            display: "flex",
                            alignItems: "center",
                            gap: "1rem"
                          }}>
                            <div style={{ 
                              width: "40px", 
                              height: "40px", 
                              borderRadius: "50%", 
                              display: "flex", 
                              alignItems: "center", 
                              justifyContent: "center",
                              backgroundColor: item.type === "BOOKING" ? "rgba(59, 130, 246, 0.1)" : "rgba(168, 85, 247, 0.1)",
                              fontSize: "1.2rem"
                            }}>
                              {item.type === "BOOKING" ? "📅" : "🏢"}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                                <strong style={{ fontSize: "0.95rem" }}>{item.title}</strong>
                                <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)" }}>{new Date(item.date).toLocaleDateString()}</span>
                              </div>
                              <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>{item.detail}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div>
                      <h3 style={{ marginBottom: "1.25rem" }}>Quick Actions</h3>
                      <div style={{ display: "grid", gap: "1rem" }}>
                        <button onClick={() => setActiveTab("VENDORS")} className="card" style={{ padding: "1.25rem", textAlign: "left", cursor: "pointer", border: "1px solid var(--border)", transition: "transform 0.2s" }}>
                          <h4 style={{ margin: "0 0 0.25rem 0" }}>Review Vendors ({analyticsData?.counts?.hotels?.pending || 0})</h4>
                          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>Check pending properties and vendor profiles</p>
                        </button>
                        <button onClick={() => setActiveTab("VERIFICATIONS")} className="card" style={{ padding: "1.25rem", textAlign: "left", cursor: "pointer", border: "1px solid var(--border)", transition: "transform 0.2s" }}>
                          <h4 style={{ margin: "0 0 0.25rem 0" }}>Verify Users</h4>
                          <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>Approve or reject identification documents</p>
                        </button>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === "VENDORS" && (
            <>
              <h2>Vendor & Hotel Requests</h2>
              <p style={{ color: "var(--secondary-foreground)", marginBottom: "1.5rem" }}>Review pending vendor applications, hotel setups, and deletion requests.</p>
              {loading && vendors.length === 0 ? <p>Loading...</p> : (
                <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  {vendors.filter(v => 
                    v.approvalStatus === "PENDING" || 
                    (v.hotels && v.hotels.some((h: any) => h.status === "PENDING" || h.deletionRequest === true))
                  ).length === 0 ? <p style={{ color: "var(--secondary-foreground)" }}>No active requests.</p> : (
                    vendors.filter(v => 
                      v.approvalStatus === "PENDING" || 
                      (v.hotels && v.hotels.some((h: any) => h.status === "PENDING" || h.deletionRequest === true))
                    )
                    .sort((a, b) => {
                       // Sort deletion requests to the top
                       const aReq = a.hotels?.some((h: any) => h.deletionRequest) ? 1 : 0;
                       const bReq = b.hotels?.some((h: any) => h.deletionRequest) ? 1 : 0;
                       return bReq - aReq;
                    })
                    .map(vendor => (
                      <VendorRow key={vendor.id} vendor={vendor} onUpdate={() => { fetchVendors(); fetchArchivedHotels(); }} />
                    ))
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === "ALL_USERS" && (
            <div className="animate-fade-in">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem", flexWrap: "wrap", gap: "1rem" }}>
                <div>
                  <h2>User Management</h2>
                  <p style={{ color: "var(--secondary-foreground)", margin: 0 }}>Directory of all registered accounts on the platform.</p>
                </div>
                <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                   <div>
                     <label style={{ fontSize: "0.75rem", fontWeight: "bold", display: "block", marginBottom: "0.25rem" }}>Role</label>
                     <select className="input" style={{ width: "120px", height: "35px", padding: "0 0.5rem" }} value={userRoleFilter} onChange={e => setUserRoleFilter(e.target.value)}>
                        <option value="ALL">All Roles</option>
                        <option value="USER">User</option>
                        <option value="VENDOR">Vendor</option>
                        <option value="ADMIN">Admin</option>
                     </select>
                   </div>
                   <div>
                     <label style={{ fontSize: "0.75rem", fontWeight: "bold", display: "block", marginBottom: "0.25rem" }}>Verification</label>
                     <select className="input" style={{ width: "120px", height: "35px", padding: "0 0.5rem" }} value={userStatusFilter} onChange={e => setUserStatusFilter(e.target.value)}>
                        <option value="ALL">All Status</option>
                        <option value="VERIFIED">Verified</option>
                        <option value="UNVERIFIED">Unverified</option>
                     </select>
                   </div>
                </div>
              </div>
              
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "600px" }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--border)", textAlign: "left" }}>
                      <th style={{ padding: "1rem" }}>User</th>
                      <th style={{ padding: "1rem" }}>Role</th>
                      <th style={{ padding: "1rem" }}>Status</th>
                      <th style={{ padding: "1rem" }}>Joined</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users
                      .filter(u => userRoleFilter === "ALL" || u.role === userRoleFilter)
                      .filter(u => userStatusFilter === "ALL" || (userStatusFilter === "VERIFIED" ? u.isVerified : !u.isVerified))
                      .map(u => (
                      <tr key={u.id} style={{ borderBottom: "1px solid var(--border)" }}>
                        <td style={{ padding: "1rem" }}>
                          <div style={{ fontWeight: 600 }}>{u.name}</div>
                          <div style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>{u.email}</div>
                        </td>
                        <td style={{ padding: "1rem" }}>
                          <span style={{ 
                            padding: "0.25rem 0.5rem", borderRadius: "var(--radius)", fontSize: "0.75rem", fontWeight: "bold",
                            backgroundColor: u.role === "ADMIN" ? "var(--primary)" : u.role === "VENDOR" ? "var(--accent)" : "var(--secondary)",
                            color: "white"
                          }}>{u.role}</span>
                        </td>
                        <td style={{ padding: "1rem" }}>
                          {u.isVerified ? <span style={{ color: "var(--success)" }}>✅ Verified</span> : <span style={{ color: "var(--destructive)" }}>❌ Unverified</span>}
                        </td>
                        <td style={{ padding: "1rem", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
                          {new Date(u.createdAt).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "ALL_VENDORS" && (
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
          )}

          {activeTab === "VERIFICATIONS" && (
            <>
              <h2>Pending User Verifications</h2>
              {loading ? <p>Loading...</p> : (
                <div style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "1.5rem" }}>
                  {verifications.length === 0 ? <p style={{ color: "var(--secondary-foreground)" }}>No pending verifications found.</p> : (
                    verifications.map(doc => (
                      <UserVerificationRow key={doc.id} doc={doc} onUpdate={fetchVerifications} />
                    ))
                  )}
                </div>
              )}
            </>
          )}

          {activeTab === "LOCATIONS" && (
            <>
              <h2>Predefined Locations</h2>
              <p style={{ color: "var(--secondary-foreground)", marginBottom: "2rem" }}>
                Vendors can only choose from these locations when adding properties.
              </p>

              <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                {/* Countries List */}
                <div>
                  <h3>Countries ({locations.length})</h3>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                    {locations.map(c => (
                      <div key={c.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)"}}>
                        <button onClick={() => { setSelectedCountry(c.id); setSelectedDistrict(""); }} style={{ border: "none", background: "none", cursor: "pointer", fontWeight: selectedCountry === c.id ? "bold" : "normal" }}>
                          {c.name}
                        </button>
                        <button onClick={() => handleDeleteLocation("COUNTRY", c.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", padding: "0 0.25rem" }}>&times;</button>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input className="input" placeholder="New Country" value={newCountry} onChange={e => setNewCountry(e.target.value)} />
                    <button className="btn btn-primary" onClick={() => handleCreateLocation("COUNTRY", { name: newCountry }, () => setNewCountry(""))}>Add</button>
                  </div>
                </div>

                {/* Districts List */}
                {selectedCountry && (
                  <div style={{ paddingLeft: "1rem", borderLeft: "2px solid var(--border)"}}>
                    <h3>Districts in {currentCountryObj?.name}</h3>
                    <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                      {currentCountryObj?.districts?.map((d: any) => (
                        <div key={d.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", backgroundColor: "rgba(166, 118, 83, 0.1)", borderRadius: "var(--radius)"}}>
                          <button onClick={() => setSelectedDistrict(d.id)} style={{ border: "none", background: "none", cursor: "pointer", fontWeight: selectedDistrict === d.id ? "bold" : "normal" }}>
                            {d.name}
                          </button>
                          <button onClick={() => handleDeleteLocation("DISTRICT", d.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", padding: "0 0.25rem" }}>&times;</button>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <input className="input" placeholder="New District" value={newDistrict} onChange={e => setNewDistrict(e.target.value)} />
                      <button className="btn btn-primary" onClick={() => handleCreateLocation("DISTRICT", { name: newDistrict, countryId: selectedCountry }, () => setNewDistrict(""))}>Add</button>
                    </div>
                  </div>
                )}

                {/* Cities List */}
                {selectedCountry && selectedDistrict && (
                  <div style={{ paddingLeft: "2rem", borderLeft: "2px solid var(--border)"}}>
                    <h3>Cities in {currentDistrictObj?.name}</h3>
                    <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                      {currentDistrictObj?.cities?.map((city: any) => (
                        <div key={city.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)"}}>
                          <span>{city.name}</span>
                          <button onClick={() => handleDeleteLocation("CITY", city.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", padding: "0 0.25rem" }}>&times;</button>
                        </div>
                      ))}
                    </div>
                    <div style={{ display: "flex", gap: "0.5rem" }}>
                      <input className="input" placeholder="New City" value={newCity} onChange={e => setNewCity(e.target.value)} />
                      <button className="btn btn-primary" onClick={() => handleCreateLocation("CITY", { name: newCity, districtId: selectedDistrict }, () => setNewCity(""))}>Add</button>
                    </div>
                  </div>
                )}

              </div>
            </>
          )}

          {activeTab === "AMENITIES" && (
            <>
              <h2>Predefined Amenities</h2>
              <p style={{ color: "var(--secondary-foreground)", marginBottom: "2rem" }}>
                Define standard amenities for Vendors to assign to their Hotels and Rooms.
              </p>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem" }}>
                {/* Hotel Amenities */}
                <div>
                  <h3>Hotel Amenities</h3>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                    {amenities.hotelAmenities?.map((a: any) => (
                      <div key={a.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)"}}>
                        <span>{a.name}</span>
                        <button onClick={() => handleDeleteAmenity("HOTEL", a.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", padding: "0 0.25rem" }}>&times;</button>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input className="input" placeholder="e.g., Free Parking, Bar" value={newHotelAmenity} onChange={e => setNewHotelAmenity(e.target.value)} />
                    <button className="btn btn-primary" onClick={() => handleCreateAmenity("HOTEL", newHotelAmenity, () => setNewHotelAmenity(""))}>Add</button>
                  </div>
                </div>

                {/* Room Amenities */}
                <div>
                  <h3>Room Amenities</h3>
                  <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1rem", flexWrap: "wrap", marginTop: "0.5rem" }}>
                    {amenities.roomAmenities?.map((a: any) => (
                      <div key={a.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.25rem 0.75rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)"}}>
                        <span>{a.name}</span>
                        <button onClick={() => handleDeleteAmenity("ROOM", a.id)} style={{ color: "var(--destructive)", border: "none", background: "none", cursor: "pointer", padding: "0 0.25rem" }}>&times;</button>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <input className="input" placeholder="e.g., AC, Balcony" value={newRoomAmenity} onChange={e => setNewRoomAmenity(e.target.value)} />
                    <button className="btn btn-primary" onClick={() => handleCreateAmenity("ROOM", newRoomAmenity, () => setNewRoomAmenity(""))}>Add</button>
                  </div>
                </div>
              </div>
            </>
          )}

          {activeTab === "PURPOSES" && (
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
          )}

          {activeTab === "BLOGS" && <ManageBlogsTab />}

          {activeTab === "ARCHIVED_HOTELS" && (
            <div className="animate-fade-in">
              <h2 style={{ marginBottom: "1.5rem" }}>📦 Archived / Suspended Hotels</h2>
              <p style={{ color: "var(--secondary-foreground)", marginBottom: "1.5rem" }}>
                These hotels have been suspended and are no longer visible to guests. All historical data including bookings, rooms, and reviews is preserved.
              </p>
              {loading ? <p>Loading archived hotels...</p> : archivedHotels.length === 0 ? (
                <p style={{ textAlign: "center", padding: "3rem", color: "var(--secondary-foreground)" }}>No archived hotels found.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                  {archivedHotels.map((hotel: any) => (
                    <div key={hotel.id} style={{ padding: "1.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", borderLeft: "4px solid var(--destructive)" }}>
                      {/* Header */}
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem", marginBottom: "1rem" }}>
                        <div>
                          <h3 style={{ margin: "0 0 0.25rem 0" }}>{hotel.name}</h3>
                          <p style={{ margin: 0, color: "var(--secondary-foreground)", fontSize: "0.875rem" }}>
                            📍 {hotel.street ? `${hotel.street}, ` : ''}{hotel.city}, {hotel.district ? `${hotel.district}, ` : ''}{hotel.country}
                          </p>
                          <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.8rem", color: "var(--secondary-foreground)" }}>
                            🏢 Vendor: {hotel.vendor?.user?.name || "Unknown"} ({hotel.vendor?.user?.email || "N/A"})
                          </p>
                        </div>
                        <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                          <span style={{ padding: "0.25rem 0.75rem", fontSize: "0.75rem", fontWeight: "bold", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)" }}>SUSPENDED</span>
                          <button onClick={() => handleUnsuspendHotel(hotel.id)} className="btn btn-outline" style={{ padding: "0.25rem 0.75rem", fontSize: "0.75rem" }}>Restore</button>
                        </div>
                      </div>

                      <p style={{ marginBottom: "1rem" }}>{hotel.description}</p>

                      {/* Quick Stats */}
                      <div style={{ display: "flex", gap: "1.5rem", marginBottom: "1.5rem", flexWrap: "wrap" }}>
                        <div style={{ padding: "0.5rem 1rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", fontSize: "0.85rem" }}>
                          <strong>{hotel.rooms?.length || 0}</strong> Rooms
                        </div>
                        <div style={{ padding: "0.5rem 1rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", fontSize: "0.85rem" }}>
                          <strong>{hotel.bookings?.length || 0}</strong> Bookings
                        </div>
                        <div style={{ padding: "0.5rem 1rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", fontSize: "0.85rem" }}>
                          <strong>{hotel.reviews?.length || 0}</strong> Reviews
                        </div>
                        <div style={{ padding: "0.5rem 1rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", fontSize: "0.85rem" }}>
                          <strong>{hotel.images?.length || 0}</strong> Photos
                        </div>
                      </div>

                      {/* Rooms */}
                      {hotel.rooms && hotel.rooms.length > 0 && (
                        <details style={{ marginBottom: "1rem" }}>
                          <summary style={{ cursor: "pointer", fontWeight: "bold", marginBottom: "0.5rem" }}>🛏️ Rooms ({hotel.rooms.length})</summary>
                          <div style={{ display: "grid", gap: "0.5rem", paddingLeft: "1rem" }}>
                            {hotel.rooms.map((room: any) => (
                              <div key={room.id} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                                  <strong>{room.title}</strong>
                                  <span style={{ fontSize: "0.75rem", padding: "0.15rem 0.5rem", borderRadius: "var(--radius)", backgroundColor: "var(--accent)", color: "white" }}>{room.category}</span>
                                </div>
                                <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>{room.description}</p>
                                {room.pricing && (
                                  <div style={{ display: "flex", gap: "1rem", marginTop: "0.5rem", fontSize: "0.8rem", flexWrap: "wrap" }}>
                                    {room.pricing.price3hr && <span>3hr: ${room.pricing.price3hr}</span>}
                                    {room.pricing.price6hr && <span>6hr: ${room.pricing.price6hr}</span>}
                                    {room.pricing.price12hr && <span>12hr: ${room.pricing.price12hr}</span>}
                                    {room.pricing.price24hr && <span>24hr: ${room.pricing.price24hr}</span>}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </details>
                      )}

                      {/* Bookings */}
                      {hotel.bookings && hotel.bookings.length > 0 && (
                        <details style={{ marginBottom: "1rem" }}>
                          <summary style={{ cursor: "pointer", fontWeight: "bold", marginBottom: "0.5rem" }}>📝 Bookings ({hotel.bookings.length})</summary>
                          <div style={{ display: "grid", gap: "0.5rem", paddingLeft: "1rem" }}>
                            {hotel.bookings.map((booking: any) => (
                              <div key={booking.id} style={{ padding: "0.75rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", fontSize: "0.85rem" }}>
                                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
                                  <span><strong>{booking.user?.name}</strong> ({booking.user?.email})</span>
                                  <span style={{
                                    padding: "0.15rem 0.5rem",
                                    borderRadius: "var(--radius)",
                                    fontSize: "0.7rem",
                                    fontWeight: "bold",
                                    backgroundColor: booking.status === "ACCEPTED" ? "var(--success)" : booking.status === "REJECTED" ? "var(--destructive)" : "var(--accent)",
                                    color: "white"
                                  }}>{booking.status}</span>
                                </div>
                                <p style={{ margin: "0.25rem 0 0 0", color: "var(--secondary-foreground)" }}>
                                  Room: {booking.room?.title} • {booking.duration}hr • ${booking.totalPrice} • {new Date(booking.checkIn).toLocaleDateString()}
                                </p>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}

                      {/* Reviews */}
                      {hotel.reviews && hotel.reviews.length > 0 && (
                        <details style={{ marginBottom: "1rem" }}>
                          <summary style={{ cursor: "pointer", fontWeight: "bold", marginBottom: "0.5rem" }}>⭐ Reviews ({hotel.reviews.length})</summary>
                          <div style={{ display: "grid", gap: "0.5rem", paddingLeft: "1rem" }}>
                            {hotel.reviews.map((rev: any) => (
                              <div key={rev.id} style={{ padding: "0.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                                <div style={{ display: "flex", justifyContent: "space-between" }}>
                                  <strong style={{ fontSize: "0.85rem" }}>
                                    <span style={{ color: "#FBBF24" }}>★</span> {rev.rating}/5 — {rev.user?.name || "Guest"}
                                  </strong>
                                  <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)" }}>{new Date(rev.createdAt).toLocaleDateString()}</span>
                                </div>
                                <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.85rem", fontStyle: "italic" }}>"{rev.comment || "No comment"}"</p>
                              </div>
                            ))}
                          </div>
                        </details>
                      )}

                      {/* Gallery */}
                      {hotel.images && hotel.images.length > 0 && (
                        <details>
                          <summary style={{ cursor: "pointer", fontWeight: "bold", marginBottom: "0.5rem" }}>🖼️ Gallery ({hotel.images.length} photos)</summary>
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(100px, 1fr))", gap: "0.5rem", paddingLeft: "1rem" }}>
                            {hotel.images.map((img: any) => (
                              <div key={img.id} style={{ height: "70px", borderRadius: "6px", overflow: "hidden", border: "1px solid var(--border)" }}>
                                <img src={img.imageUrl} alt="Gallery" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                              </div>
                            ))}
                          </div>
                        </details>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
