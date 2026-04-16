"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import UserBookingsTab from "./UserBookingsTab";
import UserSavedHotelsTab from "./UserSavedHotelsTab";
import UserProfileTab from "./UserProfileTab";
import DashboardMobileSelector from "@/components/DashboardMobileSelector";


function TabSync({ onTabChange }: { onTabChange: (t: string) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) onTabChange(tab.toUpperCase());
  }, [searchParams, onTabChange]);
  return null;
}

const USER_TABS = [
  { id: "BOOKINGS", label: "My Bookings", icon: "📅", badgeKey: "action_needed" },
  { id: "SAVED", label: "Saved Hotels", icon: "❤️" },
  { id: "PROFILE", label: "Profile Info", icon: "👤" },
];


export default function UserDashboard() {
  const [activeTab, setActiveTab] = useState("BOOKINGS");
  const [bookings, setBookings] = useState<any[]>([]);
  const [savedHotels, setSavedHotels] = useState<any[]>([]);
  const [userDocs, setUserDocs] = useState<any[]>([]);
  const [profileData, setProfileData] = useState<any>(null);
  const [docType, setDocType] = useState("PASSPORT");
  const [uploading, setUploading] = useState(false);
  const [processingPayment, setProcessingPayment] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);
  const [bookingFilter, setBookingFilter] = useState("ALL"); // ALL, PAST, CURRENT, FUTURE

  useEffect(() => {
    setHasMounted(true);


    // Initial tab sync logic moved to TabSync component


    fetchBookings();
    fetchSavedHotels();
    fetchDocuments();
    fetchProfile();

    // Background polling for badge counts (bookings)
    const interval = setInterval(() => {
      fetchBookings();
    }, 5000);

    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      clearInterval(interval);
    };
  }, []);

  const fetchBookings = async () => {
    try {
      const res = await fetch("/api/user/bookings");
      if (res.ok) setBookings(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchSavedHotels = async () => {
    try {
      const res = await fetch("/api/user/favorites?expanded=true");
      if (res.ok) setSavedHotels(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchDocuments = async () => {
    try {
      const res = await fetch("/api/user/verification");
      if (res.ok) setUserDocs(await res.json());
    } catch (err) { console.error(err); }
  };

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/user/profile");
      if (res.ok) setProfileData(await res.json());
    } catch (err) { console.error(err); }
  };

  const handleIdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok) throw new Error(uploadData.error);

      const verifyRes = await fetch("/api/user/verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentUrl: uploadData.url,
          documentType: docType
        })
      });
      const verifyData = await verifyRes.json();
      if (!verifyRes.ok) throw new Error(verifyData.error);

      setUserDocs([verifyData, ...userDocs]);
      alert("ID uploaded successfully! It is now pending for verification.");
    } catch (err: any) {
      alert("Upload failed: " + err.message);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handlePayment = async (bookingId: string) => {
    if (!confirm("Are you sure you want to proceed with the payment?")) return;

    setProcessingPayment(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/pay`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentMethod: "USER_DASHBOARD" })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Payment failed");

      alert("Payment successful! Your stay is now confirmed.");
      fetchBookings(); // Refresh list
    } catch (err: any) {
      alert(err.message);
    } finally {
      setProcessingPayment(null);
    }
  };

  const badgeCounts = {
    action_needed: bookings.filter(b => b.status === "ACCEPTED" && (!b.paymentStatus || b.paymentStatus === "UNPAID")).length
  };

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>

      <Suspense fallback={null}>
        <TabSync onTabChange={setActiveTab} />
      </Suspense>

      {/* Mobile Profile Header */}
      {hasMounted && isMobile && profileData && (
        <div
          onClick={() => setActiveTab("PROFILE")}
          className="card hoverable-card"
          style={{
            marginBottom: "1.5rem",
            padding: "1rem",
            display: "flex",
            alignItems: "center",
            gap: "1rem",
            backgroundColor: "var(--card)",
            cursor: "pointer"
          }}>
          <div style={{ width: "60px", height: "60px", borderRadius: "50%", overflow: "hidden", border: "2px solid var(--primary)", flexShrink: 0 }}>
            {profileData.image ? (
              <img src={profileData.image} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ background: "var(--secondary)", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem" }}>
                {profileData.name.charAt(0)}
              </div>
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: "0 0 0.25rem 0", fontSize: "1.1rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{profileData.name}</h3>
            {profileData.isVerified ? (
              <span style={{ color: "var(--success)", fontSize: "0.75rem", fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                ✅ Verified
              </span>
            ) : (
              <span style={{ color: "#f59e0b", fontSize: "0.75rem", fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.25rem" }}>
                ⚠️ Not Verified
              </span>
            )}
          </div>
        </div>
      )}

      <div style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "2.5rem" }}>
        <h1 style={{ margin: 0 }}>{profileData?.name ? `${profileData.name.split(" ")[0]}'s Dashboard` : "User Dashboard"}</h1>
      </div>

      {hasMounted && isMobile && (
        <DashboardMobileSelector
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          tabs={USER_TABS}
          badges={badgeCounts}
        />
      )}

      <div className="dashboard-layout">

        {/* Sidebar */}
        {!isMobile && (
          <aside className="card dashboard-sidebar" style={{ padding: "0.75rem" }}>
            {USER_TABS.map(tab => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`dashboard-tab-btn${activeTab === tab.id ? " active" : ""}`}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}
              >
                <span>{tab.icon} {tab.label}</span>
                {tab.id === "BOOKINGS" && badgeCounts.action_needed > 0 && (
                  <span style={{ backgroundColor: "var(--primary)", color: "white", borderRadius: "1rem", padding: "0.1rem 0.5rem", fontSize: "0.65rem", fontWeight: "bold" }}>
                    {badgeCounts.action_needed}
                  </span>
                )}
              </button>
            ))}
          </aside>
        )}

        {/* Content Area */}
        <div className="dashboard-content-area card" style={{ minHeight: "400px" }}>
          {activeTab === "BOOKINGS" && (
            <UserBookingsTab
              bookings={bookings}
              bookingFilter={bookingFilter}
              setBookingFilter={setBookingFilter}
              processingPayment={processingPayment}
              handlePayment={handlePayment}
            />
          )}

          {activeTab === "SAVED" && (
            <UserSavedHotelsTab savedHotels={savedHotels} />
          )}

          {activeTab === "PROFILE" && (
            <UserProfileTab
              profileData={profileData}
              docType={docType}
              setDocType={setDocType}
              uploading={uploading}
              handleIdUpload={handleIdUpload}
              userDocs={userDocs}
            />
          )}
        </div>
      </div>
    </div>
  );
}
