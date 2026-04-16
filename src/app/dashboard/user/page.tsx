"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function TabSync({ onTabChange }: { onTabChange: (t: string) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) onTabChange(tab.toUpperCase());
  }, [searchParams, onTabChange]);
  return null;
}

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

    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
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

  const tabs = [
    { id: "BOOKINGS", label: "My Bookings", icon: "📅" },
    { id: "SAVED", label: (hasMounted && isMobile) ? "Favourite" : "Saved Hotels", icon: "❤️" },
    { id: "PROFILE", label: (hasMounted && isMobile) ? "Profile" : "Profile Info", icon: "👤" },
  ];

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>
      <Suspense fallback={null}>
        <TabSync onTabChange={setActiveTab} />
      </Suspense>
      
      {/* Mobile Profile Header */}
      {hasMounted && isMobile && profileData && (
        <div className="card" style={{ 
          marginBottom: "1.5rem", 
          padding: "1rem", 
          display: "flex", 
          alignItems: "center", 
          gap: "1rem",
          backgroundColor: "var(--card)"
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

      <div className="dashboard-layout">
        
        {/* Sidebar */}
        <aside className="card dashboard-sidebar" style={{ padding: "0.75rem" }}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`dashboard-tab-btn${activeTab === tab.id ? " active" : ""}`}
              style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}
            >
              <span>{tab.icon} {tab.label}</span>
              {tab.id === "BOOKINGS" && (
                (() => {
                  const actionCount = bookings.filter(b => b.status === "ACCEPTED" && (!b.paymentStatus || b.paymentStatus === "UNPAID")).length;
                  if (actionCount > 0) {
                    return (
                      <span style={{ backgroundColor: "var(--primary)", color: "white", borderRadius: "1rem", padding: "0.1rem 0.5rem", fontSize: "0.65rem", fontWeight: "bold" }}>
                        {actionCount}
                      </span>
                    );
                  }
                  return null;
                })()
              )}
            </button>
          ))}
        </aside>

        {/* Content Area */}
        <div className="card" style={{ minHeight: "400px" }}>
          {activeTab === "BOOKINGS" && (
            <div className="animate-fade-in">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
                <h2 style={{ margin: 0 }}>My Bookings</h2>
                <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                  {["ALL", "CURRENT", "FUTURE", "PAST"].map((filterOpt) => (
                    <button
                      key={filterOpt}
                      onClick={() => setBookingFilter(filterOpt)}
                      className={`btn ${bookingFilter === filterOpt ? "btn-primary" : "btn-outline"}`}
                      style={{ padding: "0.4rem 0.8rem", fontSize: "0.85rem" }}
                    >
                      {filterOpt === "ALL" ? "All" : filterOpt === "CURRENT" ? "Current" : filterOpt === "FUTURE" ? "Future" : "Past"}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                {(() => {
                  let result = [...bookings];
                  
                  if (bookingFilter !== "ALL") {
                    result = result.filter((b: any) => {
                      const now = new Date();
                      const start = new Date(b.startTime);
                      const durationMatch = b.durationType.match(/\\d+/);
                      const hours = durationMatch ? parseInt(durationMatch[0], 10) : 0;
                      const end = new Date(start.getTime() + hours * 60 * 60 * 1000);

                      const isToday = 
                        start.getDate() === now.getDate() &&
                        start.getMonth() === now.getMonth() &&
                        start.getFullYear() === now.getFullYear();

                      let category = "FUTURE";
                      if (isToday || (now >= start && now <= end)) {
                        category = "CURRENT";
                      } else if (now > end) {
                        category = "PAST";
                      }
                      
                      return category === bookingFilter;
                    });
                  }

                  if (bookingFilter === "FUTURE") {
                    result.sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime());
                  } else {
                    result.sort((a, b) => new Date(b.startTime).getTime() - new Date(a.startTime).getTime());
                  }

                  if (result.length === 0) {
                    return <p style={{ color: "var(--secondary-foreground)" }}>You have no {bookingFilter !== "ALL" ? bookingFilter.toLowerCase() : ""} bookings yet.</p>;
                  }

                  return result.map((b: any) => (
                    <div key={b.id} className="compact-list-item">
                      <div style={{ flex: 1 }}>
                        <h4 style={{ margin: "0 0 0.5rem 0" }}>{b.room?.hotel?.name} - {b.room?.title}</h4>
                        <p style={{ margin: "0 0 0.25rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
                          📅 {new Date(b.startTime).toLocaleString()} • {b.durationType}
                        </p>
                        <p style={{ margin: 0, fontSize: "0.875rem" }}>
                          <strong>ID:</strong> {b.id}
                        </p>
                      </div>
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.5rem", flexShrink: 0 }}>
                        <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                          <span style={{
                            padding: "0.25rem 0.75rem",
                            borderRadius: "1rem",
                            fontSize: "0.75rem",
                            fontWeight: "bold",
                            backgroundColor: b.status === "ACCEPTED" ? "var(--success)" : b.status === "REJECTED" ? "var(--destructive)" : "var(--secondary)",
                            color: b.status === "PENDING" ? "var(--foreground)" : "white"
                          }}>
                            {b.status} {b.paymentStatus === "PAID" && "• PAID"}
                          </span>
                          <span className="btn btn-outline" style={{ pointerEvents: "none" }}>${b.totalPrice}</span>
                        </div>

                        {b.status?.toUpperCase() === "REJECTED" && b.rejectionReason && (
                          <p style={{ margin: 0, fontSize: "0.75rem", color: "var(--destructive)", fontWeight: 500 }}>
                            Reason: {b.rejectionReason}
                          </p>
                        )}

                        {b.status?.toUpperCase() === "ACCEPTED" && (!b.paymentStatus || b.paymentStatus?.toUpperCase() === "UNPAID") && (
                          <button
                            onClick={() => handlePayment(b.id)}
                            disabled={processingPayment === b.id}
                            className="btn btn-primary"
                            style={{
                              padding: "0.5rem 1.5rem",
                              fontSize: "0.875rem",
                              display: "flex",
                              alignItems: "center",
                              gap: "0.5rem",
                              boxShadow: "var(--shadow-sm)"
                            }}
                          >
                            {processingPayment === b.id ? (
                              "Processing..."
                            ) : (
                              <>
                                <span style={{ fontSize: "1.1rem" }}>💳</span> Make a Payment
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  ));
                })()}
              </div>
            </div>
          )}

          {activeTab === "SAVED" && (
            <div className="animate-fade-in">
              <h2 style={{ marginBottom: "1.5rem" }}>Saved Hotels</h2>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "1.5rem" }}>
                {savedHotels.length === 0 ? (
                  <p style={{ color: "var(--secondary-foreground)" }}>You haven't saved any hotels yet.</p>
                ) : (
                  savedHotels.map((hotel: any) => (
                    <Link href={`/hotel/${hotel.id}`} key={hotel.id} style={{ textDecoration: "none", color: "inherit" }}>
                      <div className="hoverable-card" style={{ border: "1px solid var(--border)", borderRadius: "var(--radius)", overflow: "hidden", display: "flex", flexDirection: "column", height: "100%" }}>
                        <div style={{ height: "150px", background: `url(${hotel.coverImage || "/images/hero.png"}) center/cover no-repeat` }} />
                        <div style={{ padding: "1rem", flex: 1 }}>
                          <h4 style={{ margin: "0 0 0.5rem 0" }}>{hotel.name}</h4>
                          <p style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>📍 {hotel.city}, {hotel.country}</p>
                        </div>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "PROFILE" && (
            <div className="animate-fade-in">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2.5rem" }}>
                <h2 style={{ margin: 0 }}>Profile & Verification</h2>
                <Link href="/profile" className="btn btn-primary">⚙️ Update Profile</Link>
              </div>

              {profileData ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "3rem" }}>
                  {/* Basic Profile Info */}
                  <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", alignItems: "center", paddingBottom: "2rem", borderBottom: "1px solid var(--border-alpha)" }}>
                    <div style={{ width: "100px", height: "100px", borderRadius: "50%", overflow: "hidden", border: "3px solid var(--primary)", flexShrink: 0 }}>
                      {profileData.image ? (
                        <img src={profileData.image} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      ) : (
                        <div style={{ background: "var(--secondary)", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem" }}>
                          {profileData.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <div style={{ flex: 1, display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
                      <div>
                        <label className="label">Full Name</label>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          <p style={{ fontWeight: 600, margin: 0 }}>{profileData.name}</p>
                          {profileData.isVerified ? (
                            <span style={{
                              backgroundColor: "var(--success)",
                              color: "white",
                              fontSize: "0.65rem",
                              fontWeight: "bold",
                              padding: "0.15rem 0.6rem",
                              borderRadius: "100px",
                              textTransform: "uppercase"
                            }}>
                              Verified
                            </span>
                          ) : (
                            <span style={{ 
                              backgroundColor: "rgba(245, 158, 11, 0.1)", 
                              color: "#f59e0b", 
                              fontSize: "0.65rem", 
                              fontWeight: "bold", 
                              padding: "0.15rem 0.6rem", 
                              borderRadius: "100px",
                              border: "1px solid #f59e0b",
                              textTransform: "uppercase"
                            }}>
                              Not Verified
                            </span>
                          )}
                        </div>
                      </div>
                      <div>
                        <label className="label">Email Address</label>
                        <p style={{ fontWeight: 600, margin: 0 }}>{profileData.email}</p>
                      </div>
                      <div>
                        <label className="label">Role</label>
                        <p style={{ margin: 0 }}><span className="badge">{profileData.role}</span></p>
                      </div>
                    </div>
                  </div>

                  {/* ID Verification Section integrated into Profile */}
                  <div style={{ backgroundColor: "var(--secondary-alpha)", padding: "2rem", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                    <h3 style={{ marginTop: 0, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      🛡️ Identity Verification
                    </h3>
                    
                    <div style={{ display: "grid", gap: "2.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
                      {/* Upload Form */}
                      <div>
                        <p style={{ fontSize: "0.9rem", color: "var(--secondary-foreground)", marginBottom: "1.5rem" }}>
                          Upload an official ID (Passport, National ID, or License) to verify your identity and unlock premium booking features.
                        </p>
                        
                        <label className="label">Select Document Type</label>
                        <select className="input" value={docType} onChange={e => setDocType(e.target.value)} disabled={uploading} style={{ marginBottom: "1rem" }}>
                          <option value="PASSPORT">Passport</option>
                          <option value="CITIZENSHIP">Citizenship</option>
                          <option value="NATIONAL_ID">National ID</option>
                          <option value="DRIVING_LICENSE">Driving License</option>
                          <option value="OTHER">Other</option>
                        </select>

                        <div style={{ position: "relative" }}>
                          <input type="file" id="id-upload-profile" hidden onChange={handleIdUpload} accept="image/*,.pdf" disabled={uploading} />
                          <label htmlFor="id-upload-profile" className="btn btn-outline" style={{ cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", width: "100%", padding: "1rem" }}>
                            {uploading ? "⏳ Uploading..." : "📤 Click to Upload Document"}
                          </label>
                        </div>
                      </div>

                      {/* Current Docs List */}
                      <div>
                        <h4 style={{ marginTop: 0, marginBottom: "1rem", fontSize: "1rem" }}>Your Verification Documents</h4>
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                          {userDocs.length === 0 ? (
                            <div style={{ padding: "1.5rem", textAlign: "center", backgroundColor: "var(--card)", border: "1px solid var(--border)", borderRadius: "var(--radius)", color: "var(--secondary-foreground)", fontSize: "0.875rem" }}>
                              No documents uploaded yet.
                            </div>
                          ) : (
                            userDocs.map((doc: any) => (
                              <div key={doc.id} style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", display: "flex", justifyContent: "space-between", alignItems: "center", backgroundColor: "var(--card)" }}>
                                <div>
                                  <strong style={{ display: "block", fontSize: "0.875rem" }}>{doc.documentType}</strong>
                                  <div style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)" }}>{new Date(doc.uploadedAt).toLocaleDateString()}</div>
                                </div>
                                <span style={{ 
                                  padding: "0.2rem 0.6rem", borderRadius: "1rem", fontSize: "0.7rem", fontWeight: "bold",
                                  backgroundColor: doc.verificationStatus === "APPROVED" ? "var(--success)" : 
                                                 doc.verificationStatus === "REJECTED" ? "var(--destructive)" : "var(--secondary)",
                                  color: doc.verificationStatus === "PENDING" ? "var(--foreground)" : "white"
                                }}>{doc.verificationStatus}</span>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ padding: "3rem", textAlign: "center" }}>
                  <p>Loading profile securely...</p>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
