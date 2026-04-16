"use client";

import { useEffect, useState, Suspense } from "react";
import ManageBlogsTab from "@/components/ManageBlogsTab";
import { useSearchParams } from "next/navigation";
import AdminOverviewTab from "./AdminOverviewTab";
import AdminVendorRequestsTab from "./AdminVendorRequestsTab";
import AdminDeletionRequestsTab from "./AdminDeletionRequestsTab";
import AdminUsersDirectoryTab from "./AdminUsersDirectoryTab";
import AdminVendorsDirectoryTab from "./AdminVendorsDirectoryTab";
import AdminVerificationsTab from "./AdminVerificationsTab";
import AdminLocationsTab from "./AdminLocationsTab";
import AdminAmenitiesTab from "./AdminAmenitiesTab";
import AdminPurposesTab from "./AdminPurposesTab";
import AdminArchivedDataTab from "./AdminArchivedDataTab";
import DashboardMobileSelector from "@/components/DashboardMobileSelector";


function TabSync({ onTabChange }: { onTabChange: (t: string) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) onTabChange(tab.toUpperCase());
  }, [searchParams, onTabChange]);
  return null;
}

const ADMIN_TABS = [
  { id: "OVERVIEW", label: "Platform Overview", icon: "📊" },
  { id: "VENDORS", label: "Vendor Requests", icon: "🔔", badgeKey: "vendors_pending" },
  { id: "DELETIONS", label: "Deletion Requests", icon: "🛑", badgeKey: "deletions_pending", badgeColor: "#dc2626" },
  { id: "ALL_USERS", label: "All Platform Users", icon: "👥" },
  { id: "ALL_VENDORS", label: "Vendor Directory", icon: "🏢" },
  { id: "VERIFICATIONS", label: "User Verifications", icon: "🛡️", badgeKey: "verifications_pending" },
  { id: "LOCATIONS", label: "Manage Locations", icon: "🗺️" },
  { id: "AMENITIES", label: "Platform Amenities", icon: "✨" },
  { id: "PURPOSES", label: "Stay Purposes", icon: "📋" },
  { id: "BLOGS", label: "Manage Blogs", icon: "✍️" },
  { id: "ARCHIVED_DATA", label: "Unified Archive", icon: "📦" },
];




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
  const [isMobile, setIsMobile] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Forms states
  const [newCountry, setNewCountry] = useState("");
  const [selectedCountry, setSelectedCountry] = useState("");
  const [newDistrict, setNewDistrict] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newHotelAmenity, setNewHotelAmenity] = useState("");
  const [newRoomAmenity, setNewRoomAmenity] = useState("");
  const [newPurpose, setNewPurpose] = useState("");

  async function fetchVendors(skipLoading = false) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/vendors", { cache: 'no-store' });
      const data = await res.json();
      if(Array.isArray(data)) setVendors(data);
    } catch (err) { console.error(err); }
    if (!skipLoading) setLoading(false);
  }

  async function fetchLocations() {
    const res = await fetch("/api/locations", { cache: 'no-store' });
    const data = await res.json();
    if (Array.isArray(data)) setLocations(data);
  }

  const fetchAmenities = async () => {
    const res = await fetch("/api/amenities");
    const data = await res.json();
    if (data && data.hotelAmenities) setAmenities(data);
  };

  async function fetchAnalytics(skipLoading = false) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/analytics", { cache: 'no-store' });
      const data = await res.json();
      if (!data.error) setAnalyticsData(data);
    } catch (err) { console.error(err); }
    if (!skipLoading) setLoading(false);
  }

  async function fetchUsers(skipLoading = false) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/users", { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) setUsers(data);
    } catch (err) { console.error(err); }
    if (!skipLoading) setLoading(false);
  }

  async function fetchAllVendors(skipLoading = false) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/vendors", { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) setAllVendors(data);
    } catch (err) { console.error(err); }
    if (!skipLoading) setLoading(false);
  }

  async function fetchArchivedHotels(skipLoading = false) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/archived-hotels", { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) setArchivedHotels(data);
    } catch (err) { console.error(err); }
    if (!skipLoading) setLoading(false);
  }

  const handleRestoreVendor = async (vendorId: string) => {
    if (!confirm("Are you sure you want to restore this vendor profile? They will be able to manage their listings again.")) return;
    try {
      const res = await fetch("/api/admin/vendors", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ vendorId, approvalStatus: "APPROVED" }) // Approving a vendor clears archived/deletionRequest usually, but let's check API
      });
      // Wait, I should make sure the API clears isArchived. Let's check API again.
      if (res.ok) {
        fetchAllVendors();
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => {
    if (activeTab === "OVERVIEW") fetchAnalytics();
    if (activeTab === "VENDORS") fetchVendors();
    if (activeTab === "DELETIONS") fetchVendors();
    if (activeTab === "ALL_USERS") fetchUsers();
    if (activeTab === "ALL_VENDORS") fetchAllVendors();
    if (activeTab === "LOCATIONS") fetchLocations();
    if (activeTab === "AMENITIES") fetchAmenities();
    if (activeTab === "PURPOSES") fetchPurposes();
    if (activeTab === "ARCHIVED_DATA") {
      fetchArchivedHotels();
      fetchAllVendors();
    }
  }, [activeTab]);

  async function fetchPurposes() {
    const res = await fetch("/api/stay-purposes");
    const data = await res.json();
    if (Array.isArray(data)) setPurposes(data);
  }

  async function refreshAllData() {
    // Refresh all related lists to ensure state is synced cross-tab
    setLoading(true);
    try {
      await Promise.all([
        fetchVendors(true),
        fetchAllVendors(true),
        fetchUsers(true),
        fetchVerifications(true),
        fetchAnalytics(true)
      ]);
    } catch (err) {
      console.error("Global refresh error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function fetchVerifications(skipLoading = false) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/verifications", { cache: 'no-store' });
      const data = await res.json();
      if (Array.isArray(data)) setVerifications(data);
    } catch (err) { console.error(err); }
    if (!skipLoading) setLoading(false);
  }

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

  const badgeCounts = {
    vendors_pending: vendors.filter(v => 
      v.approvalStatus === "PENDING" || 
      (v.hotels && v.hotels.some((h: any) => h.status === "PENDING"))
    ).length,
    deletions_pending: vendors.filter(v => v.deletionRequest).length,
    verifications_pending: verifications.filter(v => v.verificationStatus === "PENDING").length
  };

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>
      <Suspense fallback={null}>
        <TabSync onTabChange={setActiveTab} />
      </Suspense>
      <h1 style={{ marginBottom: "2rem" }}>Admin Dashboard</h1>

      {hasMounted && isMobile && (
        <DashboardMobileSelector 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          tabs={ADMIN_TABS}
          badges={badgeCounts}
        />
      )}

      <div className="dashboard-layout">
        {!isMobile && (
          <aside className="card dashboard-sidebar" style={{ padding: "0.75rem" }}>
            <button 
              onClick={() => setActiveTab("OVERVIEW")}
              className={`dashboard-tab-btn${activeTab === "OVERVIEW" ? " active" : ""}`}
              style={{ justifyContent: "flex-start" }}>
              📊 Platform Overview
            </button>
            
            <div style={{ borderTop: "1px solid var(--border)", margin: "0.5rem 0" }} />

            <button 
              onClick={() => setActiveTab("VENDORS")}
              className={`dashboard-tab-btn${activeTab === "VENDORS" ? " active" : ""}`}
              style={{ justifyContent: "space-between" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>🔔 Vendor Requests</span>
              {badgeCounts.vendors_pending > 0 && (
                <span style={{ backgroundColor: "var(--primary)", color: "white", borderRadius: "1rem", padding: "0.1rem 0.5rem", fontSize: "0.65rem", fontWeight: "bold" }}>
                  {badgeCounts.vendors_pending}
                </span>
              )}
            </button>
            
            <button 
              onClick={() => setActiveTab("DELETIONS")}
              className={`dashboard-tab-btn${activeTab === "DELETIONS" ? " active" : ""}`}
              style={{ justifyContent: "space-between" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>🛑 Deletion Requests</span>
              {badgeCounts.deletions_pending > 0 && (
                <span style={{ backgroundColor: "#dc2626", color: "white", borderRadius: "1rem", padding: "0.1rem 0.5rem", fontSize: "0.65rem", fontWeight: "bold" }}>
                  {badgeCounts.deletions_pending}
                </span>
              )}
            </button>
            
            <button 
              onClick={() => setActiveTab("ALL_USERS")}
              className={`dashboard-tab-btn${activeTab === "ALL_USERS" ? " active" : ""}`}
              style={{ justifyContent: "flex-start" }}>
              👥 All Platform Users
            </button>
            
            <button 
              onClick={() => setActiveTab("ALL_VENDORS")}
              className={`dashboard-tab-btn${activeTab === "ALL_VENDORS" ? " active" : ""}`}
              style={{ justifyContent: "flex-start" }}>
              🏢 Vendor Directory
            </button>
            
            <button 
              onClick={() => setActiveTab("VERIFICATIONS")}
              className={`dashboard-tab-btn${activeTab === "VERIFICATIONS" ? " active" : ""}`}
              style={{ justifyContent: "space-between" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>🛡️ User Verifications</span>
              {badgeCounts.verifications_pending > 0 && (
                <span style={{ backgroundColor: "var(--primary)", color: "white", borderRadius: "1rem", padding: "0.1rem 0.5rem", fontSize: "0.65rem", fontWeight: "bold" }}>
                  {badgeCounts.verifications_pending}
                </span>
              )}
            </button>
            
            <button 
              onClick={() => setActiveTab("LOCATIONS")}
              className={`dashboard-tab-btn${activeTab === "LOCATIONS" ? " active" : ""}`}
              style={{ justifyContent: "flex-start" }}>
              🗺️ Manage Locations
            </button>
            
            <button 
              onClick={() => setActiveTab("AMENITIES")}
              className={`dashboard-tab-btn${activeTab === "AMENITIES" ? " active" : ""}`}
              style={{ justifyContent: "flex-start" }}>
              ✨ Platform Amenities
            </button>
            
            <button 
              onClick={() => setActiveTab("PURPOSES")}
              className={`dashboard-tab-btn${activeTab === "PURPOSES" ? " active" : ""}`}
              style={{ justifyContent: "flex-start" }}>
              📋 Stay Purposes
            </button>
            
            <button 
              onClick={() => setActiveTab("BLOGS")}
              className={`dashboard-tab-btn${activeTab === "BLOGS" ? " active" : ""}`}
              style={{ justifyContent: "flex-start" }}>
              ✍️ Manage Blogs
            </button>
            
            <button 
              onClick={() => setActiveTab("ARCHIVED_DATA")}
              className={`dashboard-tab-btn${activeTab === "ARCHIVED_DATA" ? " active" : ""}`}
              style={{ justifyContent: "flex-start" }}>
              📦 Unified Archive
            </button>
          </aside>
        )}

        <div className="dashboard-content-area card" style={{ minHeight: "600px" }}>
          {activeTab === "OVERVIEW" && (
            <AdminOverviewTab
              analyticsData={analyticsData}
              loading={loading}
              setActiveTab={setActiveTab}
              hasMounted={hasMounted}
              isMobile={isMobile}
            />
          )}

          {activeTab === "VENDORS" && (
            <AdminVendorRequestsTab
              vendors={vendors}
              loading={loading}
              refreshAllData={refreshAllData}
              fetchArchivedHotels={fetchArchivedHotels}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === "DELETIONS" && (
            <AdminDeletionRequestsTab
              vendors={vendors}
              loading={loading}
              refreshAllData={refreshAllData}
              fetchArchivedHotels={fetchArchivedHotels}
              setActiveTab={setActiveTab}
            />
          )}

          {activeTab === "ALL_USERS" && (
            <AdminUsersDirectoryTab
              users={users}
              userRoleFilter={userRoleFilter}
              setUserRoleFilter={setUserRoleFilter}
              userStatusFilter={userStatusFilter}
              setUserStatusFilter={setUserStatusFilter}
            />
          )}

          {activeTab === "ALL_VENDORS" && (
            <AdminVendorsDirectoryTab
              allVendors={allVendors}
              vendorStatusFilter={vendorStatusFilter}
              setUserVendorStatusFilter={setUserVendorStatusFilter}
            />
          )}

          {activeTab === "VERIFICATIONS" && (
            <AdminVerificationsTab
              verifications={verifications}
              loading={loading}
              refreshAllData={refreshAllData}
            />
          )}

          {activeTab === "LOCATIONS" && (
            <AdminLocationsTab
              locations={locations}
              selectedCountry={selectedCountry}
              setSelectedCountry={setSelectedCountry}
              selectedDistrict={selectedDistrict}
              setSelectedDistrict={setSelectedDistrict}
              newCountry={newCountry}
              setNewCountry={setNewCountry}
              newDistrict={newDistrict}
              setNewDistrict={setNewDistrict}
              newCity={newCity}
              setNewCity={setNewCity}
              handleCreateLocation={handleCreateLocation}
              handleDeleteLocation={handleDeleteLocation}
            />
          )}

          {activeTab === "AMENITIES" && (
            <AdminAmenitiesTab
              amenities={amenities}
              newHotelAmenity={newHotelAmenity}
              setNewHotelAmenity={setNewHotelAmenity}
              newRoomAmenity={newRoomAmenity}
              setNewRoomAmenity={setNewRoomAmenity}
              handleCreateAmenity={handleCreateAmenity}
              handleDeleteAmenity={handleDeleteAmenity}
            />
          )}

          {activeTab === "PURPOSES" && (
            <AdminPurposesTab
              purposes={purposes}
              newPurpose={newPurpose}
              setNewPurpose={setNewPurpose}
              handleCreatePurpose={handleCreatePurpose}
              handleDeletePurpose={handleDeletePurpose}
            />
          )}

          {activeTab === "BLOGS" && <ManageBlogsTab />}

          {activeTab === "ARCHIVED_DATA" && (
            <AdminArchivedDataTab
              allVendors={allVendors}
              archivedHotels={archivedHotels}
              loading={loading}
              handleRestoreVendor={handleRestoreVendor}
              fetchArchivedHotels={fetchArchivedHotels}
              fetchVendors={fetchVendors}
            />
          )}

        </div>
      </div>
    </div>
  );
}
