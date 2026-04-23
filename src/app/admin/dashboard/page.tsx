"use client";

import React, { useEffect, useState, Suspense } from "react";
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
import AdminReviewsTab from "./AdminReviewsTab";
import DashboardMobileSelector, { TabConfig } from "@/components/DashboardMobileSelector";
import ConfirmationModal from "@/components/ConfirmationModal";


function TabSync({ onTabChange }: { onTabChange: (t: string) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) onTabChange(tab.toUpperCase());
  }, [searchParams, onTabChange]);
  return null;
}

const ADMIN_TABS: TabConfig[] = [
  { id: "OVERVIEW", label: "Platform Overview", icon: "📊" },
  { id: "VENDORS", label: "Vendor Requests", icon: "🔔", badgeKey: "vendors_pending" },
  { id: "DELETIONS", label: "Deletion Requests", icon: "🛑", badgeKey: "deletions_pending", badgeColor: "#dc2626" },
  { id: "ALL_USERS", label: "All Platform Users", icon: "👥" },
  { id: "ALL_VENDORS", label: "Vendor Directory", icon: "🏢" },
  { id: "VERIFICATIONS", label: "User Verifications", icon: "🛡️", badgeKey: "verifications_pending" },
  { id: "LOCATIONS", label: "Manage Locations", icon: "🗺️" },
  { id: "AMENITIES", label: "Platform Amenities", icon: "✨" },
  { id: "PURPOSES", label: "Stay Purposes", icon: "📋" },
  { id: "BLOGS", label: "Manage Blogs", icon: "✍️", badgeKey: "blogs_count" },
  { id: "REVIEWS", label: "Manage Reviews", icon: "⭐" },
  { id: "ARCHIVED_DATA", label: "Unified Archive", icon: "📦" },
];




export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("OVERVIEW"); // OVERVIEW, VENDORS, ALL_USERS, ALL_VENDORS, LOCATIONS, AMENITIES, PURPOSES
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [vendors, setVendors] = useState<any[]>([]); // This is for registrations/pending
  const [allVendors, setAllVendors] = useState<any[]>([]); // This is the full directory
  const [users, setUsers] = useState<any[]>([]);
  const [verifications, setVerifications] = useState<any[]>([]);
  const [blogs, setBlogs] = useState<any[]>([]);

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

  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    cancelText?: string | null;
    isDestructive?: boolean;
    onConfirm: () => void;
  }>({ isOpen: false, title: "", message: "", onConfirm: () => {} });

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

  async function fetchVendors(skipLoading = false, signal?: AbortSignal) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/vendors", { cache: 'no-store', signal });
      const data = await res.json();
      if(Array.isArray(data)) setVendors(data);
    } catch (err: any) { 
      if (err.name === 'AbortError') return;
      console.error(err); 
    }
    if (!skipLoading) setLoading(false);
  }

  async function fetchLocations(signal?: AbortSignal) {
    try {
      const res = await fetch("/api/locations", { cache: 'no-store', signal });
      const data = await res.json();
      if (Array.isArray(data)) setLocations(data);
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error(err);
    }
  }

  const fetchAmenities = async (signal?: AbortSignal) => {
    try {
      const res = await fetch("/api/amenities", { signal });
      const data = await res.json();
      if (data && data.hotelAmenities) setAmenities(data);
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error(err);
    }
  };

  async function fetchAnalytics(skipLoading = false, signal?: AbortSignal) {
    if (!skipLoading) setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/analytics", { cache: 'no-store', signal });
      if (!res.ok) throw new Error("Failed to load platform analytics");
      const data = await res.json();
      if (!data.error) setAnalyticsData(data);
    } catch (err: any) { 
      if (err.name === 'AbortError') return;
      console.error(err);
      if (!skipLoading) setError("Connectivity issue: Unable to load dashboard analytics.");
    }
    if (!skipLoading) setLoading(false);
  }

  async function fetchUsers(skipLoading = false, signal?: AbortSignal) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/users", { cache: 'no-store', signal });
      const data = await res.json();
      if (Array.isArray(data)) setUsers(data);
    } catch (err: any) { 
      if (err.name === 'AbortError') return;
      console.error(err); 
    }
    if (!skipLoading) setLoading(false);
  }

  async function fetchAllVendors(skipLoading = false, signal?: AbortSignal) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/vendors", { cache: 'no-store', signal });
      if (!res.ok) throw new Error("Could not fetch vendor directory");
      const data = await res.json();
      if (Array.isArray(data)) setAllVendors(data);
    } catch (err: any) { 
      if (err.name === 'AbortError') return;
      console.error(err);
      if (!skipLoading) setError("Unable to reach the vendor directory. Please check your connection.");
    }
    if (!skipLoading) setLoading(false);
  }

  async function fetchArchivedHotels(skipLoading = false, signal?: AbortSignal) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/archived-hotels", { cache: 'no-store', signal });
      const data = await res.json();
      if (Array.isArray(data)) setArchivedHotels(data);
    } catch (err: any) { 
      if (err.name === 'AbortError') return;
      console.error(err); 
    }
    if (!skipLoading) setLoading(false);
  }

  async function fetchVerifications(skipLoading = false, signal?: AbortSignal) {
    if (!skipLoading) setLoading(true);
    try {
      const res = await fetch("/api/admin/verifications", { cache: 'no-store', signal });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setVerifications(data);
      }
    } catch (err: any) { 
      if (err.name === 'AbortError') return;
      console.error(err); 
    }
    if (!skipLoading) setLoading(false);
  }

  async function fetchBlogs(signal?: AbortSignal) {
    try {
      const res = await fetch("/api/blogs", { signal });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) setBlogs(data);
      }
    } catch (err: any) { 
      if (err.name === 'AbortError') return;
      console.error(err); 
    }
  }

  const handleRestoreVendor = (vendorId: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "Restore Vendor",
      message: "Are you sure you want to restore this vendor profile? They will be able to manage their listings again.",
      confirmText: "Restore",
      isDestructive: false,
      onConfirm: async () => {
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
      }
    });
  };

  useEffect(() => {
    const controller = new AbortController();
    if (activeTab === "OVERVIEW") fetchAnalytics(false, controller.signal);
    if (activeTab === "VENDORS") fetchVendors(false, controller.signal);
    if (activeTab === "DELETIONS") fetchVendors(false, controller.signal);
    if (activeTab === "ALL_USERS") fetchUsers(false, controller.signal);
    if (activeTab === "ALL_VENDORS") fetchAllVendors(false, controller.signal);
    if (activeTab === "LOCATIONS") fetchLocations(controller.signal);
    if (activeTab === "AMENITIES") fetchAmenities(controller.signal);
    if (activeTab === "PURPOSES") fetchPurposes(controller.signal);
    if (activeTab === "ARCHIVED_DATA") {
      fetchArchivedHotels(false, controller.signal);
      fetchAllVendors(false, controller.signal);
    }
    return () => controller.abort();
  }, [activeTab]);

  // Background polling for badge counts (vendors, verifications, blogs)
  useEffect(() => {
    const controller = new AbortController();
    const interval = setInterval(() => {
      fetchVendors(true, controller.signal);
      fetchVerifications(true, controller.signal);
      fetchBlogs(controller.signal);
    }, 5000);
    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, []);

  async function fetchPurposes(signal?: AbortSignal) {
    try {
      const res = await fetch("/api/stay-purposes", { signal });
      const data = await res.json();
      if (Array.isArray(data)) setPurposes(data);
    } catch (err: any) {
      if (err.name === 'AbortError') return;
      console.error(err);
    }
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

  const handleCreatePurpose = async () => {
    if (!newPurpose.trim()) {
      setConfirmConfig({
        isOpen: true,
        title: "Input Required",
        message: "Please enter a name for the stay purpose.",
        confirmText: "OK",
        cancelText: null,
        isDestructive: false,
        onConfirm: () => {}
      });
      return;
    }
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
        setConfirmConfig({
          isOpen: true,
          title: "Action Failed",
          message: data.error || "Failed to create purpose",
          confirmText: "Close",
          cancelText: null,
          isDestructive: true,
          onConfirm: () => {}
        });
      }
    } catch (err) { console.error(err); }
  };

  const handleDeletePurpose = (id: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "Delete Purpose",
      message: "Delete this purpose?",
      confirmText: "Delete",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await fetch(`/api/admin/stay-purposes?id=${id}`, { method: "DELETE" });
          fetchPurposes();
        } catch (err) { console.error(err); }
      }
    });
  };

  const handleCreateLocation = async (type: string, payload: any, resetCb: () => void) => {
    if (type === "COUNTRY" && !payload.name?.trim()) {
      setConfirmConfig({ isOpen: true, title: "Input Required", message: "Please enter a country name.", confirmText: "OK", cancelText: null, isDestructive: false, onConfirm: () => {} });
      return;
    }
    if (type === "DISTRICT" && !payload.name?.trim()) {
      setConfirmConfig({ isOpen: true, title: "Input Required", message: "Please enter a district/state name.", confirmText: "OK", cancelText: null, isDestructive: false, onConfirm: () => {} });
      return;
    }
    if (type === "CITY" && !payload.name?.trim()) {
      setConfirmConfig({ isOpen: true, title: "Input Required", message: "Please enter a city name.", confirmText: "OK", cancelText: null, isDestructive: false, onConfirm: () => {} });
      return;
    }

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
        setConfirmConfig({
          isOpen: true,
          title: "Action Failed",
          message: data.error || "Failed to create location",
          confirmText: "Close",
          cancelText: null,
          isDestructive: true,
          onConfirm: () => {}
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteLocation = (type: string, id: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "Delete Location",
      message: "Delete this location? This might cause issues if vendors are using it.",
      confirmText: "Delete",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await fetch(`/api/admin/locations?type=${type}&id=${id}`, { method: "DELETE" });
          fetchLocations();
        } catch(err) {
          console.error(err);
        }
      }
    });
  };

  const handleCreateAmenity = async (type: string, name: string, resetCb: () => void) => {
    if (!name.trim()) {
      setConfirmConfig({
        isOpen: true,
        title: "Input Required",
        message: `Please enter a name for the ${type.toLowerCase()} amenity.`,
        confirmText: "Understood",
        cancelText: null,
        isDestructive: false,
        onConfirm: () => {}
      });
      return;
    }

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
        setConfirmConfig({
          isOpen: true,
          title: "Action Failed",
          message: data.error || "Failed to create amenity",
          confirmText: "Close",
          cancelText: null,
          isDestructive: true,
          onConfirm: () => {}
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteAmenity = (type: string, id: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "Delete Amenity",
      message: "Delete this amenity?",
      confirmText: "Delete",
      isDestructive: true,
      onConfirm: async () => {
        try {
          await fetch(`/api/admin/amenities?type=${type}&id=${id}`, { method: "DELETE" });
          fetchAmenities();
        } catch(err) {
          console.error(err);
        }
      }
    });
  };

  const currentCountryObj = locations.find(c => c.id === selectedCountry);
  const currentDistrictObj = currentCountryObj?.districts?.find((d: any) => d.id === selectedDistrict);

  const badgeCounts = {
    vendors_pending: vendors.filter(v => 
      v.approvalStatus === "PENDING" || 
      (v.hotels && v.hotels.some((h: any) => h.status === "PENDING"))
    ).length,
    deletions_pending: vendors.filter(v => v.deletionRequest).length,
    verifications_pending: verifications.filter(v => v.verificationStatus === "PENDING").length,
    blogs_count: blogs.length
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
        cancelText={confirmConfig.cancelText}
        isDestructive={confirmConfig.isDestructive}
      />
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
            {ADMIN_TABS.map((tab, index) => {
              const count = tab.badgeKey ? badgeCounts[tab.badgeKey as keyof typeof badgeCounts] : 0;
              const isActive = activeTab === tab.id;
              
              const btn = (
                <button 
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                  className={`dashboard-tab-btn${isActive ? " active" : ""}`}
                  style={{ justifyContent: count > 0 ? "space-between" : "flex-start" }}>
                  <span style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                    {tab.icon} {tab.label}
                  </span>
                  {count > 0 && (
                    <span style={{ 
                      backgroundColor: tab.badgeColor || "var(--primary)", 
                      color: tab.badgeColor ? "white" : "var(--primary-foreground)", 
                      borderRadius: "1rem", 
                      padding: "0.1rem 0.5rem", 
                      fontSize: "0.65rem", 
                      fontWeight: "bold" 
                    }}>
                      {count}
                    </span>
                  )}
                </button>
              );

              // Add a divider after the first item (Overview)
              if (index === 0) {
                return (
                  <React.Fragment key="overview-group">
                    {btn}
                    <div style={{ borderTop: "1px solid var(--border)", margin: "0.5rem 0" }} />
                  </React.Fragment>
                );
              }
              
              return btn;
            })}
          </aside>
        )}

        <div className="dashboard-content-area card" style={{ minHeight: "600px" }}>
          {error ? (
            <div className="animate-fade-in" style={{ 
              textAlign: "center", 
              padding: "4rem 2rem",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1.5rem"
            }}>
              <div style={{ fontSize: "3rem" }}>📡</div>
              <h3 style={{ margin: 0 }}>Unable to load dashboard data</h3>
              <p style={{ color: "var(--secondary-foreground)", maxWidth: "400px", margin: 0 }}>{error}</p>
              <button 
                onClick={() => { setError(null); refreshAllData(); }}
                className="btn btn-primary"
              >
                🔄 Try Again
              </button>
            </div>
          ) : (
            <>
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

          {activeTab === "BLOGS" && (
            <ManageBlogsTab isAdmin={true} />
          )}

          {activeTab === "REVIEWS" && (
            <AdminReviewsTab />
          )}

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
        </>
      )}

        </div>
      </div>
    </div>
    </>
  );
}
