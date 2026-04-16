"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ManageBlogsTab from "@/components/ManageBlogsTab";

function TabSync({ onTabChange }: { onTabChange: (t: string) => void }) {
  const searchParams = useSearchParams();
  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) onTabChange(tab.toUpperCase());
  }, [searchParams, onTabChange]);
  return null;
}

export default function VendorDashboard() {
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [vendorProfile, setVendorProfile] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [locations, setLocations] = useState<any[]>([]);
  const [amenities, setAmenities] = useState<any>({ hotelAmenities: [], roomAmenities: [] });
  const [isMobile, setIsMobile] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const [selectedHotelAmenities, setSelectedHotelAmenities] = useState<string[]>([]);
  const [selectedRoomAmenities, setSelectedRoomAmenities] = useState<string[]>([]);
  const [allPurposes, setAllPurposes] = useState<any[]>([]);
  const [selectedPurposes, setSelectedPurposes] = useState<string[]>([]);

  // New Hotel state
  const [newHotelName, setNewHotelName] = useState("");
  const [newHotelCountry, setNewHotelCountry] = useState("");
  const [newHotelDistrict, setNewHotelDistrict] = useState("");
  const [newHotelCity, setNewHotelCity] = useState("");
  const [newHotelStreet, setNewHotelStreet] = useState("");
  const [newHotelZipCode, setNewHotelZipCode] = useState("");
  const [newHotelCover, setNewHotelCover] = useState<File | null>(null);
  const [newHotelRegDoc, setNewHotelRegDoc] = useState<File | null>(null);
  const [newHotelMapLink, setNewHotelMapLink] = useState("");
  const [newHotelDesc, setNewHotelDesc] = useState("");

  const [isEditingProperty, setIsEditingProperty] = useState(false);

  // Computed hotel lists
  const activeHotels = hotels.filter(h => h.status !== "SUSPENDED");
  const hasSuspended = hotels.some(h => h.status === "SUSPENDED");
  const totalHotels = hotels.length;
  const archivedHotels = hotels.filter(h => h.status === "SUSPENDED");

  // New Room state
  const [roomTitle, setRoomTitle] = useState("");
  const [roomCategory, setRoomCategory] = useState("STANDARD");
  const [roomDesc, setRoomDesc] = useState("");
  const [price3, setPrice3] = useState("");
  const [price6, setPrice6] = useState("");
  const [price12, setPrice12] = useState("");
  const [price24, setPrice24] = useState("");
  const [roomImageFile, setRoomImageFile] = useState<File | null>(null);
  const [isEditingRoomId, setIsEditingRoomId] = useState<string | null>(null);
  const [roomIsVisible, setRoomIsVisible] = useState(true);

  // Layout tabs
  const [activeTab, setActiveTab] = useState("OVERVIEW"); // OVERVIEW, PROPERTY, BOOKINGS, REVIEWS
  const [analytics, setAnalytics] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [bookingFilter, setBookingFilter] = useState("ALL"); // ALL, PAST, CURRENT, FUTURE
  const [searchBookingId, setSearchBookingId] = useState("");

  // Reject Booking State
  const [activeRejectBookingId, setActiveRejectBookingId] = useState<string | null>(null);
  const [rejectReasonType, setRejectReasonType] = useState("");
  const [rejectReasonText, setRejectReasonText] = useState("");

  // Gallery State
  const [uploadingGallery, setUploadingGallery] = useState(false);

  // Verification State
  const [userDocs, setUserDocs] = useState<any[]>([]);
  const [docType, setDocType] = useState("PASSPORT");
  const [uploadingId, setUploadingId] = useState(false);

  const fetchHotels = () => {
    fetch("/api/vendor/hotels")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setHotels(data);
        setLoading(false);
      });
  };

  const fetchProfile = () => {
    fetch("/api/user/profile")
      .then(res => res.json())
      .then(data => {
        if (data && data.vendorProfile) {
          setVendorProfile(data.vendorProfile);
          setUserProfile(data);
        }
      });
  };

  const fetchLocations = () => {
    fetch("/api/locations")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setLocations(data);
      });
  };

  const fetchAmenities = () => {
    fetch("/api/amenities")
      .then(res => res.json())
      .then(data => {
        if (data && data.hotelAmenities) setAmenities(data);
      });
  };

  const fetchDocuments = () => {
    fetch("/api/user/verification")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setUserDocs(data);
      }).catch(err => console.error(err));
  };

  const fetchPurposes = () => {
    fetch("/api/stay-purposes")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAllPurposes(data);
      });
  };

  useEffect(() => {
    setHasMounted(true);


    // Initial tab sync logic moved to TabSync component


    fetchHotels();
    fetchProfile();
    fetchLocations();
    fetchAmenities();
    fetchPurposes();
    fetchDocuments();

    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const fetchVendorBookings = () => {
    setLoadingBookings(true);
    fetch("/api/vendor/bookings")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setBookings(data);
        setLoadingBookings(false);
      });
  };

  const fetchAnalytics = () => {
    setLoadingAnalytics(true);
    fetch("/api/vendor/analytics")
      .then(res => res.json())
      .then(data => {
        setAnalytics(data);
        setLoadingAnalytics(false);
      });
  };

  useEffect(() => {
    if (activeTab === "OVERVIEW") {
      fetchAnalytics();
    } else if (activeTab === "BOOKINGS") {
      fetchVendorBookings();
    } else if (activeTab === "REVIEWS") {
      // Collect reviews from hotels state to display it
      const allReviews: any[] = [];
      hotels.forEach(h => {
        if (h.reviews) allReviews.push(...h.reviews);
      });
      setReviews(allReviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
    } else if (activeTab === "PROFILE") {
      fetchProfile();
      fetchDocuments();
    }
  }, [activeTab, hotels]);

  const handleUpdateBookingStatus = async (bookingId: string, status: string, providedReason?: string) => {
    let finalReason = providedReason || "";

    if (status === "REJECTED" && !finalReason.trim()) {
      alert("A reason is strictly required to reject.");
      return;
    }

    try {
      const res = await fetch(`/api/vendor/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status,
          ...(status === "REJECTED" ? { rejectionReason: finalReason.trim() } : {})
        })
      });
      if (res.ok) {
        fetchVendorBookings(); // Refresh
      } else {
        const errorData = await res.json();
        alert(`Failed: ${errorData.error || res.statusText}`);
      }
    } catch (err) {
      console.error("Fetch error", err);
      alert("Network error occurred.");
    }
  };

  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const hotelId = activeHotels[0].id;

    setUploadingGallery(true);
    const formData = new FormData();
    for (let i = 0; i < e.target.files.length; i++) {
      formData.append("images", e.target.files[i]);
    }

    try {
      const res = await fetch(`/api/vendor/hotels/${hotelId}/gallery`, {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        fetchHotels(); // refresh
      } else {
        alert("Failed to upload images.");
      }
    } catch (err) {
      console.error(err);
      alert("Error uploading images");
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleDeleteGalleryImage = async (imageId: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return;
    const hotelId = activeHotels[0].id;
    try {
      const res = await fetch(`/api/vendor/hotels/${hotelId}/gallery`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageId })
      });
      if (res.ok) fetchHotels();
    } catch (e) { console.error(e); }
  };

  const handleIdUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingId(true);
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
      setUploadingId(false);
      e.target.value = '';
    }
  };

  const handleDeleteProfile = async () => {
    const isApproved = vendorProfile?.approvalStatus === "APPROVED";
    const msg = isApproved
      ? "Are you sure you want to request profile deletion? Administrators will review your request."
      : "Are you sure you want to archive your profile? This will hide all your listings and you will no longer be able to manage them.";

    if (!confirm(msg)) return;

    try {
      const res = await fetch("/api/vendor/profile", { method: "DELETE" });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchProfile();
      } else {
        alert(data.error || "Action failed");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    }
  };

  const handleCancelDeletionRequest = async () => {
    if (!confirm("Cancel your deletion request?")) return;
    try {
      const res = await fetch("/api/vendor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cancelDeletionRequest: true })
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message);
        fetchProfile();
      } else {
        alert(data.error || "Action failed");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    }
  };

  const handleCreateHotel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHotelCover) return alert("Please upload a cover photo");
    if (!newHotelRegDoc) return alert("Please upload your Business Registration Document");

    try {
      const formData = new FormData();
      formData.append("name", newHotelName);
      formData.append("country", newHotelCountry);
      formData.append("district", newHotelDistrict);
      formData.append("city", newHotelCity);
      formData.append("street", newHotelStreet);
      if (newHotelZipCode) formData.append("zipCode", newHotelZipCode);
      if (newHotelMapLink) formData.append("googleMapsLink", newHotelMapLink);
      formData.append("description", newHotelDesc);
      formData.append("amenities", JSON.stringify(selectedHotelAmenities));
      formData.append("stayPurposes", JSON.stringify(selectedPurposes));
      formData.append("coverImage", newHotelCover);
      formData.append("registrationDoc", newHotelRegDoc);

      const res = await fetch("/api/vendor/hotels", {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        setNewHotelName(""); setNewHotelCountry(""); setNewHotelDistrict("");
        setNewHotelCity(""); setNewHotelStreet(""); setNewHotelZipCode("");
        setNewHotelDesc(""); setNewHotelCover(null); setNewHotelRegDoc(null);
        setNewHotelMapLink("");
        fetchHotels();
        fetchProfile(); // Reload profile to catch the newly updated PENDING status
      } else {
        const errData = await res.json();
        alert(errData.error || "Failed to create hotel");
      }
    } catch (err) {
      console.error(err);
      alert("An error occurred");
    }
  }

  const handleDeleteHotel = async (hotelId: string) => {
    if (!confirm("Are you sure you want to suspend this property? It will be hidden from public listings.")) return;
    try {
      const res = await fetch(`/api/vendor/hotels/${hotelId}`, { method: "DELETE" });
      if (res.ok) {
        setHotels([]);
        fetchHotels();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to suspend");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const startEditProperty = () => {
    const h = activeHotels[0];
    setNewHotelName(h.name);
    setNewHotelCountry(h.country);
    setNewHotelDistrict(h.district);
    setNewHotelCity(h.city);
    setNewHotelStreet(h.street);
    setNewHotelDesc(h.description);
    if (h.stayPurposes) {
      setSelectedPurposes(h.stayPurposes.map((p: any) => p.purposeId));
    }
    if (h.hotelAmenities) {
      setSelectedHotelAmenities(h.hotelAmenities.map((a: any) => a.amenityId));
    }
    setNewHotelMapLink(h.googleMapsLink || "");
    setIsEditingProperty(true);
  };

  const handleUpdateProperty = async () => {
    const hotelId = activeHotels[0].id;
    try {
      const res = await fetch(`/api/vendor/hotels/${hotelId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newHotelName,
          country: newHotelCountry,
          district: newHotelDistrict,
          city: newHotelCity,
          street: newHotelStreet,
          description: newHotelDesc,
          stayPurposes: selectedPurposes,
          hotelAmenities: selectedHotelAmenities,
          googleMapsLink: newHotelMapLink
        })
      });
      if (res.ok) {
        setIsEditingProperty(false);
        fetchHotels();
      } else {
        const err = await res.json();
        alert(err.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const clearRoomForm = () => {
    setRoomTitle(""); setRoomDesc(""); setPrice3(""); setPrice6(""); setPrice12(""); setPrice24("");
    setRoomImageFile(null);
    setSelectedRoomAmenities([]);
    setRoomIsVisible(true);
    const fileInput = document.getElementById("roomImageUpload") as HTMLInputElement;
    if (fileInput) fileInput.value = "";
  };

  const handleAddRoom = async (e: React.FormEvent, hotelId: string) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/vendor/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          hotelId,
          title: roomTitle,
          category: roomCategory,
          description: roomDesc,
          pricing: {
            price3hr: price3,
            price6hr: price6,
            price12hr: price12,
            price24hr: price24,
          },
          amenities: selectedRoomAmenities,
          isVisible: roomIsVisible
        })
      });
      if (res.ok) {
        const newRoomData = await res.json();

        // Handle file upload here if selected
        if (roomImageFile && newRoomData.id) {
          const formData = new FormData();
          formData.append("file", roomImageFile);
          formData.append("roomId", newRoomData.id);
          try {
            await fetch("/api/vendor/rooms/images", {
              method: "POST",
              body: formData
            });
          } catch (err) {
            console.error("Failed to upload image", err);
          }
        }

        clearRoomForm();
        fetchHotels(); // refresh data
      } else {
        const errData = await res.json();
        alert("Failed: " + errData.error);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditRoom = (room: any) => {
    setIsEditingRoomId(room.id);
    setRoomTitle(room.title);
    setRoomCategory(room.category);
    setRoomDesc(room.description);
    setRoomIsVisible(room.isVisible !== undefined ? room.isVisible : true);
    if (room.pricing) {
      setPrice3(room.pricing.price3hr?.toString() || "");
      setPrice6(room.pricing.price6hr?.toString() || "");
      setPrice12(room.pricing.price12hr?.toString() || "");
      setPrice24(room.pricing.price24hr?.toString() || "");
    }
    if (room.amenities) {
      setSelectedRoomAmenities(room.amenities.map((a: any) => a.amenityId));
    }
  };

  const handleUpdateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isEditingRoomId) return;
    try {
      const res = await fetch(`/api/vendor/rooms/${isEditingRoomId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: roomTitle,
          category: roomCategory,
          description: roomDesc,
          pricing: {
            price3hr: price3,
            price6hr: price6,
            price12hr: price12,
            price24hr: price24,
          },
          amenities: selectedRoomAmenities,
          isVisible: roomIsVisible
        })
      });
      if (res.ok) {
        setIsEditingRoomId(null);
        clearRoomForm();
        fetchHotels();
      } else {
        const err = await res.json();
        alert(err.error || "Update failed");
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteRoom = async (roomId: string) => {
    if (!confirm("Are you sure you want to delete this room?")) return;
    try {
      const res = await fetch(`/api/vendor/rooms/${roomId}`, { method: "DELETE" });
      if (res.ok) fetchHotels();
      else {
        const err = await res.json();
        alert(err.error || "Delete failed");
      }
    } catch (err) { console.error(err); }
  };

  const handleToggleRoomVisibility = async (roomId: string, currentVisibility: boolean) => {
    try {
      const res = await fetch(`/api/vendor/rooms/${roomId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isVisible: !currentVisibility })
      });
      if (res.ok) fetchHotels();
    } catch (err) { console.error(err); }
  };

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>
      <Suspense fallback={null}>
        <TabSync onTabChange={setActiveTab} />
      </Suspense>

      {/* Mobile Profile Header */}
      {hasMounted && isMobile && userProfile && (
        <div className="card" style={{
          marginBottom: "1.5rem",
          padding: "1rem",
          display: "flex",
          alignItems: "center",
          gap: "1rem",
          backgroundColor: "var(--card)"
        }}>
          <div style={{ width: "60px", height: "60px", borderRadius: "50%", overflow: "hidden", border: "2px solid var(--primary)", flexShrink: 0 }}>
            {userProfile.image ? (
              <img src={userProfile.image} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              <div style={{ background: "var(--secondary)", width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "1.5rem" }}>
                {userProfile.name?.charAt(0).toUpperCase()}
              </div>
            )}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <h3 style={{ margin: "0 0 0.25rem 0", fontSize: "1.1rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{userProfile.name}</h3>
            {userProfile.isVerified ? (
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

      <h1 style={{ marginBottom: "2rem" }}>{userProfile?.name ? `${userProfile.name.split(" ")[0]}'s Dashboard` : "Vendor Dashboard"}</h1>

      <div className="dashboard-layout">

        {/* Sidebar */}
        <div className="card dashboard-sidebar" style={{ padding: "0.75rem" }}>
          <button onClick={() => setActiveTab("OVERVIEW")} className={`dashboard-tab-btn${activeTab === "OVERVIEW" ? " active" : ""}`}>📊 Overview</button>
          <button onClick={() => setActiveTab("PROPERTY")} className={`dashboard-tab-btn${activeTab === "PROPERTY" ? " active" : ""}`}>🏨 My Hotel</button>
          <button onClick={() => setActiveTab("BOOKINGS")} className={`dashboard-tab-btn${activeTab === "BOOKINGS" ? " active" : ""}`} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
            <span>📋 Bookings</span>
            {bookings.filter(b => b.status === "PENDING").length > 0 && (
              <span style={{ backgroundColor: "var(--primary)", color: "white", borderRadius: "1rem", padding: "0.1rem 0.5rem", fontSize: "0.65rem", fontWeight: "bold" }}>
                {bookings.filter(b => b.status === "PENDING").length}
              </span>
            )}
          </button>
          <button onClick={() => setActiveTab("REVIEWS")} className={`dashboard-tab-btn${activeTab === "REVIEWS" ? " active" : ""}`}>📝 Reviews</button>
          <button onClick={() => setActiveTab("BLOGS")} className={`dashboard-tab-btn${activeTab === "BLOGS" ? " active" : ""}`}>✍️ Blogs</button>
          <button onClick={() => setActiveTab("PROFILE")} className={`dashboard-tab-btn${activeTab === "PROFILE" ? " active" : ""}`}>👤 Profile</button>
        </div>

        {/* Content */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>

          {vendorProfile?.isArchived ? (
            <div className="card animate-fade-in" style={{
              textAlign: "center",
              padding: "4rem 2rem",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: "1.5rem",
              backgroundColor: "#fef2f2",
              border: "1px solid #fee2e2",
              borderRadius: "var(--radius)"
            }}>
              <div style={{ fontSize: "4rem" }}>📦</div>
              <h1 style={{ margin: 0, color: "#991b1b" }}>Account Deleted</h1>
              <p style={{ maxWidth: "500px", color: "#b91c1c", fontSize: "1.1rem" }}>
                Your vendor profile has been deleted. All your listings are currently suspended and hidden from the platform.
                If you believe this is an error, please contact administration.
              </p>
              <button
                onClick={() => window.location.href = "/contact"}
                className="btn btn-primary"
                style={{ marginTop: "1rem" }}
              >
                📬 Contact Administration
              </button>
            </div>
          ) : (
            <>

              {vendorProfile && vendorProfile.approvalStatus !== "APPROVED" && (
                <div style={{
                  padding: "1rem",
                  borderRadius: "var(--radius)",
                  backgroundColor: vendorProfile.approvalStatus === "PENDING" ? "rgba(234, 179, 8, 0.1)" : "rgba(239, 68, 68, 0.1)",
                  border: `1px solid ${vendorProfile.approvalStatus === "PENDING" ? "var(--accent)" : "var(--destructive)"}`,
                  color: "var(--foreground)",
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem"
                }}>
                  <span style={{ fontSize: "1.5rem" }}>
                    {vendorProfile.approvalStatus === "PENDING" ? "⏳" : "❌"}
                  </span>
                  <div>
                    <h4 style={{ margin: "0 0 0.25rem 0", color: vendorProfile.approvalStatus === "PENDING" ? "var(--accent)" : "var(--destructive)" }}>
                      Account {vendorProfile.approvalStatus === "PENDING" ? "Pending Review" : "Rejected"}
                    </h4>
                    <p style={{ margin: 0, fontSize: "0.875rem" }}>
                      {vendorProfile.approvalStatus === "PENDING"
                        ? "Your vendor account is currently under review by an administrator. You can build your hotel, but it will not be visible to users until approved."
                        : "Your application was rejected. Please contact support via your admin for next steps."}
                    </p>
                    {vendorProfile.approvalStatus === "REJECTED" && vendorProfile.adminFeedback && (
                      <div style={{ marginTop: "0.5rem", padding: "0.5rem", backgroundColor: "white", borderRadius: "0.25rem", fontSize: "0.875rem" }}>
                        <strong>Admin Feedback:</strong> {vendorProfile.adminFeedback}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "OVERVIEW" && (
                <div className="card animate-fade-in" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <h2 style={{ margin: 0, fontSize: "1.75rem" }}>Dashboard Overview</h2>
                    <button onClick={fetchAnalytics} className="btn btn-outline" style={{ padding: "0.5rem 1rem", fontSize: "0.875rem" }}>
                      🔄 Refresh Data
                    </button>
                  </div>

                  {loadingAnalytics ? (
                    <p style={{ color: "var(--secondary-foreground)" }}>Loading analytics...</p>
                  ) : analytics ? (
                    <>
                      {/* Top Level Key Metrics */}
                      <div className="metric-card-grid">
                        <div className="metric-box hoverable-card" style={{ background: "linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)" }}>
                          <h3>Total Earnings</h3>
                          <p className="metric-value">
                            ${(analytics?.totalEarnings || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                        </div>

                        <div className="metric-box hoverable-card" style={{
                          background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)"
                        }}>
                          <h3>Accepted Bookings</h3>
                          <p className="metric-value" style={{ color: "var(--success)" }}>
                            {analytics?.acceptedBookings || 0}
                          </p>
                        </div>

                        <div className="metric-box hoverable-card" style={{
                          background: "linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(245, 158, 11, 0.05) 100%)"
                        }}>
                          <h3>Pending Requests</h3>
                          <p className="metric-value" style={{ color: "#F59E0B" }}>
                            {analytics?.pendingBookings || 0}
                          </p>
                        </div>
                      </div>

                      {/* Secondary Info Line */}
                      <div className="secondary-grid">
                        <div style={{ padding: "0.75rem 1rem", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span style={{ fontWeight: 600 }}>Total Life Time Bookings</span>
                          <span style={{ fontSize: "1rem", fontWeight: "bold" }}>{analytics?.totalBookings || 0}</span>
                        </div>
                        <div style={{ padding: "0.75rem 1rem", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span style={{ fontWeight: 600 }}>Total Properties Active</span>
                          <span style={{ fontSize: "1rem", fontWeight: "bold" }}>{analytics?.totalHotels || 0}</span>
                        </div>
                        <div style={{ padding: "0.75rem 1rem", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                          <span style={{ fontWeight: 600 }}>Total Rooms</span>
                          <span style={{ fontSize: "1rem", fontWeight: "bold" }}>{analytics?.totalRooms || 0}</span>
                        </div>
                      </div>

                      {(analytics?.unfulfilledBookings || 0) > 0 && (
                        <div style={{ padding: "1rem", borderRadius: "var(--radius)", border: "1px dashed var(--destructive)", color: "var(--destructive)", background: "rgba(239, 68, 68, 0.05)", fontSize: "0.875rem" }}>
                          <strong>Note:</strong> You have {analytics?.unfulfilledBookings || 0} cancelled or rejected bookings historically.
                        </div>
                      )}

                    </>
                  ) : (
                    <p style={{ color: "var(--destructive)" }}>Failed to load analytics.</p>
                  )}
                </div>
              )}

              {activeTab === "BLOGS" && <ManageBlogsTab />}

              {activeTab === "BOOKINGS" && (
                <div className="card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
                    <h2 style={{ margin: 0 }}>Incoming Bookings</h2>
                    <div style={{ display: "flex", gap: "1rem", alignItems: "center", flexWrap: "wrap" }}>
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
                      <input
                        type="text"
                        className="input"
                        placeholder="Search by Booking ID..."
                        style={{ width: "220px", marginBottom: 0 }}
                        value={searchBookingId}
                        onChange={e => setSearchBookingId(e.target.value)}
                      />
                    </div>
                  </div>
                  {loadingBookings ? <p>Loading...</p> : bookings.length === 0 ? <p>No bookings yet.</p> : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      {(() => {
                        let result = bookings.filter(b => b.id.toLowerCase().includes(searchBookingId.toLowerCase()));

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
                          return <p style={{ color: "var(--secondary-foreground)", textAlign: "center", padding: "2rem" }}>
                            No bookings match your current filters.
                          </p>;
                        }

                        return result.map(book => (
                          <div key={book.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                            <div>
                              <strong>{book.room?.title}</strong> - {book.durationType}
                              <p style={{ margin: "0.25rem 0", color: "var(--secondary-foreground)", fontSize: "0.875rem" }}>
                                Check-in: {new Date(book.startTime).toLocaleString()}
                              </p>
                              <p style={{ margin: 0, fontSize: "0.875rem" }}>
                                <span style={{ fontWeight: 600 }}>Booking ID:</span> <span style={{ fontFamily: "monospace" }}>{book.id}</span>
                              </p>
                              <p style={{ margin: "0.25rem 0 0 0", fontSize: "0.875rem" }}>
                                User: {book.user?.name} | Email: {book.user?.email} | Total: <strong style={{ color: "var(--foreground)" }}>${book.totalPrice}</strong>
                              </p>
                            </div>
                            <div style={{ display: "flex", gap: "0.5rem", alignItems: "flex-start", marginTop: "-0.5rem" }}>
                              {book.status === "PENDING" ? (
                                <>
                                  {activeRejectBookingId === book.id ? (
                                    <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem", alignItems: "flex-end", marginTop: "0.5rem" }}>
                                      <select className="input" style={{ width: "220px", fontSize: "0.875rem", padding: "0.25rem 0.5rem", height: "auto" }} value={rejectReasonType} onChange={e => setRejectReasonType(e.target.value)}>
                                        <option value="">Select a reason...</option>
                                        <option value="No rooms available">No rooms available</option>
                                        <option value="We are closed tomorrow">We are closed tomorrow</option>
                                        <option value="Maintenance issues">Maintenance issues</option>
                                        <option value="Other">Other</option>
                                      </select>
                                      {rejectReasonType === "Other" && (
                                        <input className="input" style={{ width: "220px", fontSize: "0.875rem", padding: "0.25rem 0.5rem" }} placeholder="Type custom reason" value={rejectReasonText} onChange={e => setRejectReasonText(e.target.value)} />
                                      )}
                                      <div style={{ display: "flex", gap: "0.5rem" }}>
                                        <button className="btn btn-outline" style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", color: "var(--foreground)" }} onClick={() => { setActiveRejectBookingId(null); setRejectReasonText(""); setRejectReasonType(""); }}>Cancel</button>
                                        <button className="btn" style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", backgroundColor: "var(--destructive)", color: "white" }} onClick={() => {
                                          const finalPayload = rejectReasonType === "Other" ? rejectReasonText : rejectReasonType;
                                          handleUpdateBookingStatus(book.id, "REJECTED", finalPayload);
                                          setActiveRejectBookingId(null);
                                          setRejectReasonText("");
                                          setRejectReasonType("");
                                        }}>Confirm Reject</button>
                                      </div>
                                    </div>
                                  ) : (
                                    <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                                      <button className="btn btn-outline" style={{ color: "var(--success)", borderColor: "var(--success)" }} onClick={() => handleUpdateBookingStatus(book.id, "ACCEPTED")}>Accept</button>
                                      <button className="btn btn-outline" style={{ color: "var(--destructive)", borderColor: "var(--destructive)" }} onClick={() => { setActiveRejectBookingId(book.id); setRejectReasonType(""); setRejectReasonText(""); }}>Reject</button>
                                    </div>
                                  )}
                                </>
                              ) : (
                                <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.25rem", marginTop: "0.5rem" }}>
                                  <span style={{
                                    padding: "0.3rem 0.6rem",
                                    borderRadius: "var(--radius)",
                                    fontSize: "0.875rem",
                                    fontWeight: "bold",
                                    backgroundColor: book.status === "ACCEPTED" ? "var(--success)" : "var(--destructive)",
                                    color: "white"
                                  }}>
                                    {book.status}
                                  </span>
                                  {book.status === "REJECTED" && book.rejectionReason && (
                                    <span style={{ fontSize: "0.75rem", color: "var(--destructive)", maxWidth: "250px", textAlign: "right" }}>
                                      Reason: {book.rejectionReason}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>
                        ));
                      })()}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "REVIEWS" && (
                <div className="card">
                  <h2 style={{ marginBottom: "1.5rem" }}>Guest Reviews</h2>
                  {reviews.length === 0 ? <p>No reviews yet.</p> : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                      {reviews.map(rev => (
                        <div key={rev.id} style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)" }}>
                          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                            <strong style={{ display: "flex", alignItems: "center", gap: "0.25rem" }}>
                              <span style={{ color: "#FBBF24" }}>★</span>
                              {rev.rating}/5
                              <span style={{ fontWeight: "normal", marginLeft: "0.5rem", color: "var(--secondary-foreground)" }}>
                                by {rev.user?.name || "Guest"}
                              </span>
                            </strong>
                            <span style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>
                              {new Date(rev.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontStyle: "italic" }}>"{rev.comment || "No comment provided."}"</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === "PROPERTY" && (
                loading ? <p>Loading your hotel profile...</p> : (
                  activeHotels.length === 0 && !hasSuspended ? (
                    <div className="card">
                      <h2>Set up Your Hotel</h2>
                      <p style={{ color: "var(--secondary-foreground)", marginBottom: "1rem" }}>You need to configure your hotel property first before adding rooms.</p>
                      <form onSubmit={handleCreateHotel} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
                        <input required type="text" placeholder="Hotel Name" className="input" value={newHotelName} onChange={e => setNewHotelName(e.target.value)} />

                        <div style={{ display: "grid", gridTemplateColumns: (hasMounted && isMobile) ? "1fr" : "1fr 1fr", gap: "1rem" }}>
                          <select required className="input" value={newHotelCountry} onChange={e => { setNewHotelCountry(e.target.value); setNewHotelDistrict(""); setNewHotelCity(""); }}>
                            <option value="">Select Country</option>
                            {locations.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                          </select>
                          <select required className="input" value={newHotelDistrict} onChange={e => { setNewHotelDistrict(e.target.value); setNewHotelCity(""); }} disabled={!newHotelCountry}>
                            <option value="">Select District / State</option>
                            {locations.find(c => c.name === newHotelCountry)?.districts?.map((d: any) => <option key={d.id} value={d.name}>{d.name}</option>)}
                          </select>
                          <select required className="input" value={newHotelCity} onChange={e => setNewHotelCity(e.target.value)} disabled={!newHotelDistrict}>
                            <option value="">Select City</option>
                            {locations.find(c => c.name === newHotelCountry)?.districts?.find((d: any) => d.name === newHotelDistrict)?.cities?.map((city: any) => <option key={city.id} value={city.name}>{city.name}</option>)}
                          </select>
                          <input required type="text" placeholder="Street Address" className="input" value={newHotelStreet} onChange={e => setNewHotelStreet(e.target.value)} />
                          <input type="text" placeholder="Zip Code (Optional)" className="input" value={newHotelZipCode} onChange={e => setNewHotelZipCode(e.target.value)} />
                          <textarea
                            placeholder="Google Maps Embed Code / Iframe (Optional)"
                            className="input"
                            rows={1}
                            value={newHotelMapLink}
                            onChange={e => setNewHotelMapLink(e.target.value)}
                          />
                        </div>

                        <div style={{ display: "grid", gridTemplateColumns: (hasMounted && isMobile) ? "1fr" : "1fr 1fr", gap: "1rem" }}>
                          <div>
                            <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Upload Hotel Cover Photo</label>
                            <input required type="file" accept="image/*" className="input" onChange={e => setNewHotelCover(e.target.files?.[0] || null)} />
                          </div>
                          <div>
                            <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold", color: "var(--primary)" }}>Business Registration Document *</label>
                            <input required type="file" accept="application/pdf,image/*" className="input" onChange={e => setNewHotelRegDoc(e.target.files?.[0] || null)} />
                          </div>
                        </div>

                        <textarea required placeholder="Description of your property" className="input" rows={3} value={newHotelDesc} onChange={e => setNewHotelDesc(e.target.value)} />

                        {allPurposes.length > 0 && (
                          <div>
                            <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Stay Purposes (e.g., Couple Friendly)</label>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                              {allPurposes.map((p: any) => (
                                <label key={p.id} style={{ 
                                  display: "inline-flex", 
                                  alignItems: "center", 
                                  gap: "0.5rem", 
                                  padding: "0.5rem 1rem", 
                                  borderRadius: "100px", 
                                  fontSize: "0.85rem", 
                                  fontWeight: 600,
                                  cursor: "pointer", 
                                  border: `2px solid ${selectedPurposes.includes(p.id) ? "var(--primary)" : "var(--border)"}`,
                                  backgroundColor: selectedPurposes.includes(p.id) ? "rgba(var(--primary-rgb, 59, 130, 246), 0.1)" : "transparent",
                                  color: selectedPurposes.includes(p.id) ? "var(--primary)" : "var(--secondary-foreground)",
                                  transition: "all 0.2s ease"
                                }}>
                                  <input
                                    type="checkbox"
                                    style={{ display: "none" }}
                                    checked={selectedPurposes.includes(p.id)}
                                    onChange={(e) => {
                                      if (e.target.checked) setSelectedPurposes([...selectedPurposes, p.id]);
                                      else setSelectedPurposes(selectedPurposes.filter(id => id !== p.id));
                                    }}
                                  />
                                  {selectedPurposes.includes(p.id) ? "✓" : "+"} {p.name}
                                </label>
                              ))}
                            </div>
                          </div>
                        )}

                        {amenities.hotelAmenities && amenities.hotelAmenities.length > 0 && (
                          <div>
                            <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Hotel Amenities</label>
                            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                              {amenities.hotelAmenities.map((a: any) => (
                                <label key={a.id} style={{ 
                                  display: "inline-flex", 
                                  alignItems: "center", 
                                  gap: "0.5rem", 
                                  padding: "0.5rem 1rem", 
                                  borderRadius: "100px", 
                                  fontSize: "0.85rem", 
                                  fontWeight: 600,
                                  cursor: "pointer", 
                                  border: `2px solid ${selectedHotelAmenities.includes(a.id) ? "var(--primary)" : "var(--border)"}`,
                                  backgroundColor: selectedHotelAmenities.includes(a.id) ? "rgba(var(--primary-rgb, 59, 130, 246), 0.1)" : "transparent",
                                  color: selectedHotelAmenities.includes(a.id) ? "var(--primary)" : "var(--secondary-foreground)",
                                  transition: "all 0.2s ease"
                                }}>
                                  <input
                                    type="checkbox"
                                    style={{ display: "none" }}
                                    checked={selectedHotelAmenities.includes(a.id)}
                                    onChange={(e) => {
                                      if (e.target.checked) setSelectedHotelAmenities([...selectedHotelAmenities, a.id]);
                                      else setSelectedHotelAmenities(selectedHotelAmenities.filter(id => id !== a.id));
                                    }}
                                  />
                                  {selectedHotelAmenities.includes(a.id) ? "✓" : "+"} {a.name}
                                </label>
                              ))}
                            </div>
                          </div>
                        )}

                        <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Create My Hotel</button>
                      </form>
                    </div>
                  ) : hasSuspended ? (
                    <div className="card animate-fade-in" style={{ 
                      textAlign: "center", 
                      padding: "4rem 2rem", 
                      backgroundColor: "#fff7ed", 
                      border: "1px solid #ffedd5", 
                      borderRadius: "var(--radius)" 
                    }}>
                      <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>⚠️</div>
                      <h2 style={{ color: "#9a3412" }}>New Listings Blocked</h2>
                      <p style={{ color: "#c2410c", maxWidth: "450px", margin: "0 auto" }}>
                        Your account has a suspended property. You cannot create new listings until your existing property is reviewed and the suspension is resolved.
                      </p>
                    </div>
                  ) : (
                    // VENDOR ALREADY HAS A HOTEL
                    <>
                      <div className="card" style={{ borderLeft: "4px solid var(--primary)" }}>
                        <div style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: (hasMounted && isMobile) ? "stretch" : "flex-start",
                          gap: "1.5rem",
                          flexDirection: (hasMounted && isMobile) ? "column" : "row"
                        }}>
                          {isEditingProperty ? (
                            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1rem" }}>
                              <input className="input" value={newHotelName} onChange={e => setNewHotelName(e.target.value)} placeholder="Property Name" />
                              <div style={{ display: "grid", gridTemplateColumns: (hasMounted && isMobile) ? "1fr" : "1fr 1fr", gap: "1rem" }}>
                                <input className="input" value={newHotelCountry || ""} disabled placeholder="Country" style={{ cursor: "not-allowed", opacity: 0.7 }} />
                                <input className="input" value={newHotelDistrict || ""} disabled placeholder="District/State" style={{ cursor: "not-allowed", opacity: 0.7 }} />
                                <input className="input" value={newHotelCity || ""} disabled placeholder="City" style={{ cursor: "not-allowed", opacity: 0.7 }} />
                                <input className="input" value={newHotelStreet} onChange={e => setNewHotelStreet(e.target.value)} placeholder="Street Address" />
                              </div>
                              <textarea className="input" value={newHotelDesc} onChange={e => setNewHotelDesc(e.target.value)} placeholder="Description" rows={3}></textarea>
                              <textarea
                                className="input"
                                value={newHotelMapLink}
                                onChange={e => setNewHotelMapLink(e.target.value)}
                                placeholder="Google Maps Embed Code / Iframe (Optional)"
                                rows={1}
                              ></textarea>

                              {allPurposes.length > 0 && (
                                <div style={{ marginTop: "1rem" }}>
                                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Update Stay Purposes</label>
                                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                                    {allPurposes.map((p: any) => (
                                      <label key={p.id} style={{ 
                                        display: "inline-flex", 
                                        alignItems: "center", 
                                        gap: "0.5rem", 
                                        padding: "0.5rem 1rem", 
                                        borderRadius: "100px", 
                                        fontSize: "0.85rem", 
                                        fontWeight: 600,
                                        cursor: "pointer", 
                                        border: `2px solid ${selectedPurposes.includes(p.id) ? "var(--primary)" : "var(--border)"}`,
                                        backgroundColor: selectedPurposes.includes(p.id) ? "rgba(var(--primary-rgb, 59, 130, 246), 0.1)" : "transparent",
                                        color: selectedPurposes.includes(p.id) ? "var(--primary)" : "var(--secondary-foreground)",
                                        transition: "all 0.2s ease"
                                      }}>
                                        <input
                                          type="checkbox"
                                          style={{ display: "none" }}
                                          checked={selectedPurposes.includes(p.id)}
                                          onChange={(e) => {
                                            if (e.target.checked) setSelectedPurposes([...selectedPurposes, p.id]);
                                            else setSelectedPurposes(selectedPurposes.filter(id => id !== p.id));
                                          }}
                                        />
                                        {selectedPurposes.includes(p.id) ? "✓" : "+"} {p.name}
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              )}

                              {amenities.hotelAmenities && amenities.hotelAmenities.length > 0 && (
                                <div style={{ marginTop: "1rem" }}>
                                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Update Hotel Amenities</label>
                                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                                    {amenities.hotelAmenities.map((a: any) => (
                                      <label key={a.id} style={{ 
                                        display: "inline-flex", 
                                        alignItems: "center", 
                                        gap: "0.5rem", 
                                        padding: "0.5rem 1rem", 
                                        borderRadius: "100px", 
                                        fontSize: "0.85rem", 
                                        fontWeight: 600,
                                        cursor: "pointer", 
                                        border: `2px solid ${selectedHotelAmenities.includes(a.id) ? "var(--primary)" : "var(--border)"}`,
                                        backgroundColor: selectedHotelAmenities.includes(a.id) ? "rgba(var(--primary-rgb, 59, 130, 246), 0.1)" : "transparent",
                                        color: selectedHotelAmenities.includes(a.id) ? "var(--primary)" : "var(--secondary-foreground)",
                                        transition: "all 0.2s ease"
                                      }}>
                                        <input
                                          type="checkbox"
                                          style={{ display: "none" }}
                                          checked={selectedHotelAmenities.includes(a.id)}
                                          onChange={(e) => {
                                            if (e.target.checked) setSelectedHotelAmenities([...selectedHotelAmenities, a.id]);
                                            else setSelectedHotelAmenities(selectedHotelAmenities.filter(id => id !== a.id));
                                          }}
                                        />
                                        {selectedHotelAmenities.includes(a.id) ? "✓" : "+"} {a.name}
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              )}
                              <div style={{ display: "flex", gap: "0.5rem" }}>
                                <button className="btn btn-primary" onClick={handleUpdateProperty}>Save Changes</button>
                                <button className="btn btn-outline" onClick={() => setIsEditingProperty(false)}>Cancel</button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div>
                                <h2 style={{ margin: "0 0 0.25rem 0" }}>{activeHotels[0].name}</h2>
                                <p style={{ margin: 0, color: "var(--secondary-foreground)" }}>📍 {activeHotels[0].street ? `${activeHotels[0].street}, ` : ''}{activeHotels[0].city}, {activeHotels[0].district ? `${activeHotels[0].district}, ` : ''}{activeHotels[0].country}</p>
                                <p style={{
                                  marginTop: "1rem",
                                  textAlign: (hasMounted && isMobile) ? "justify" : "left",
                                  hyphens: (hasMounted && isMobile) ? "auto" : "none"
                                }}>
                                  {activeHotels[0].description}
                                </p>
                              </div>
                              <div style={{
                                display: "flex",
                                gap: "0.75rem",
                                flexDirection: (hasMounted && isMobile) ? "row" : "column",
                                alignItems: (hasMounted && isMobile) ? "center" : "flex-end",
                                width: (hasMounted && isMobile) ? "100%" : "auto",
                                marginTop: (hasMounted && isMobile) ? "1rem" : "0"
                              }}>

                                {/* Exposed Edit Property to everyone */}
                                <button onClick={startEditProperty} className="btn btn-outline" style={{ padding: "0.5rem 1rem", fontSize: "0.875rem", flex: (hasMounted && isMobile) ? 1 : "unset" }}>Edit Hotel</button>


                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Hotel Gallery Section */}
                      <div className="card" style={{ marginTop: "1rem", marginBottom: "1rem" }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                          <h2 style={{ fontSize: "1.5rem", margin: 0 }}>Hotel Gallery</h2>
                          <div>
                            <input
                              type="file"
                              id="galleryUpload"
                              accept="image/*"
                              multiple
                              style={{ display: "none" }}
                              onChange={handleGalleryImageUpload}
                              disabled={uploadingGallery}
                            />
                            <label htmlFor="galleryUpload" className="btn btn-outline" style={{ cursor: "pointer", margin: 0 }}>
                              {uploadingGallery ? "..." : "+ Add Photo"}
                            </label>
                          </div>
                        </div>

                        {activeHotels[0].images && activeHotels[0].images.length > 0 ? (
                          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "1rem" }}>
                            {activeHotels[0].images.map((img: any) => (
                              <div key={img.id} style={{ position: "relative", height: "120px", borderRadius: "8px", overflow: "hidden", border: "1px solid var(--border)" }}>
                                <img src={img.imageUrl} alt="Gallery" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                                <button
                                  onClick={() => handleDeleteGalleryImage(img.id)}
                                  style={{
                                    position: "absolute", top: "4px", right: "4px",
                                    background: "rgba(0,0,0,0.6)", color: "white",
                                    border: "none", borderRadius: "50%",
                                    width: "24px", height: "24px",
                                    cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: "0.75rem"
                                  }}
                                >
                                  ✕
                                </button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div style={{ textAlign: "center", padding: "1.5rem", color: "var(--secondary-foreground)", border: "1px dashed var(--border)", borderRadius: "var(--radius)" }}>
                            No photos added yet. Enhance your listing by uploading gallery pictures!
                          </div>
                        )}
                      </div>

                      <div className="card">
                        <h2>Rooms ({activeHotels[0].rooms?.length || 0})</h2>

                        {activeHotels[0].rooms && activeHotels[0].rooms.length > 0 && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1.5rem", marginBottom: "2rem" }}>
                            {activeHotels[0].rooms.map((room: any) => (
                              <div key={room.id} className="compact-list-item">
                                <div>
                                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexWrap: "wrap" }}>
                                    <h4 style={{ margin: 0, fontSize: "1rem" }}>{room.title} <span style={{ fontSize: "0.7rem", fontWeight: "normal", padding: "0.1rem 0.35rem", background: "var(--secondary)", borderRadius: "var(--radius)" }}>{room.category}</span></h4>
                                    <span
                                      onClick={() => handleToggleRoomVisibility(room.id, room.isVisible !== false)}
                                      style={{
                                        fontSize: "0.6rem",
                                        padding: "0.15rem 0.4rem",
                                        borderRadius: "100px",
                                        fontWeight: "bold",
                                        backgroundColor: room.isVisible !== false ? "rgba(34, 197, 94, 0.1)" : "rgba(239, 68, 68, 0.1)",
                                        color: room.isVisible !== false ? "var(--success)" : "var(--destructive)",
                                        border: `1px solid ${room.isVisible !== false ? "var(--success)" : "var(--destructive)"}`,
                                        cursor: "pointer",
                                        whiteSpace: "nowrap"
                                      }}
                                      title="Toggle Visibility"
                                    >
                                      {room.isVisible !== false ? "👁️ Visible" : "🙈 Hidden"}
                                    </span>
                                  </div>
                                  {room.pricing && (
                                    <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
                                      3h: ${room.pricing.price3hr} | 6h: ${room.pricing.price6hr} | 12h: ${room.pricing.price12hr} | 24h: ${room.pricing.price24hr}
                                    </p>
                                  )}
                                  {room.images && room.images.length > 0 && (
                                    <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.5rem" }}>
                                      {room.images.map((img: any) => (
                                        <div key={img.id} style={{ width: "40px", height: "40px", borderRadius: "var(--radius)", background: `url(${img.imageUrl}) center/cover no-repeat` }} />
                                      ))}
                                    </div>
                                  )}
                                </div>
                                <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                                  <label className="btn btn-outline" style={{ padding: "0.25rem 0.75rem", fontSize: "0.875rem", cursor: "pointer", margin: 0 }}>
                                    + Photo
                                    <input
                                      type="file"
                                      style={{ display: "none" }}
                                      accept="image/*"
                                      onChange={async (e) => {
                                        const file = e.target.files?.[0];
                                        if (!file) return;

                                        const formData = new FormData();
                                        formData.append("file", file);
                                        formData.append("roomId", room.id);

                                        try {
                                          const res = await fetch("/api/vendor/rooms/images", {
                                            method: "POST",
                                            body: formData
                                          });
                                          if (res.ok) {
                                            fetchHotels(); // refresh to show image
                                          } else {
                                            alert("Upload failed");
                                          }
                                        } catch (err) { console.error(err) }
                                      }}
                                    />
                                  </label>
                                  <button onClick={() => handleEditRoom(room)} className="btn btn-outline" style={{ padding: "0.35rem 0.75rem", fontSize: "0.75rem" }}>Edit</button>
                                  <button onClick={() => handleDeleteRoom(room.id)} className="btn btn-outline" style={{ padding: "0.35rem 0.75rem", fontSize: "0.75rem", color: "var(--destructive)", borderColor: "var(--destructive)" }}>Delete</button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="premium-form-card">
                          <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem" }}>{isEditingRoomId ? "Edit Room Details" : "Add a New Room"}</h2>

                          <form onSubmit={isEditingRoomId ? handleUpdateRoom : (e) => handleAddRoom(e, activeHotels[0].id)} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>

                            {/* Section: Basic Info */}
                            <div className="form-section">
                              <h3>Basics & Description</h3>
                              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                                <div style={{ flex: "2 1 300px" }}>
                                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 600 }}>Room Title</label>
                                  <input required type="text" placeholder="e.g. Deluxe Suite with City View" className="input" value={roomTitle} onChange={e => setRoomTitle(e.target.value)} />
                                </div>
                                <div style={{ flex: "1 1 150px" }}>
                                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 600 }}>Category</label>
                                  <select className="input" value={roomCategory} onChange={e => setRoomCategory(e.target.value)}>
                                    <option value="STANDARD">Standard Room</option>
                                    <option value="ECONOMIC">Economic Room</option>
                                    <option value="PREMIUM">Premium Suite</option>
                                  </select>
                                </div>
                              </div>

                              <div>
                                <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 600 }}>Room Description</label>
                                <textarea required placeholder="Describe the room, beds, WiFi, AC..." className="input" rows={3} value={roomDesc} onChange={e => setRoomDesc(e.target.value)} />
                              </div>

                              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", padding: "0.5rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)" }}>
                                <input
                                  type="checkbox"
                                  id="roomVisibilityCheckbox"
                                  checked={roomIsVisible}
                                  onChange={e => setRoomIsVisible(e.target.checked)}
                                  style={{ width: "20px", height: "20px", cursor: "pointer" }}
                                />
                                <label htmlFor="roomVisibilityCheckbox" style={{ fontSize: "0.9rem", fontWeight: "600", cursor: "pointer" }}>
                                  Publish Room (Visible to guests)
                                </label>
                              </div>
                            </div>

                            {/* Section: Amenities */}
                            {amenities.roomAmenities && amenities.roomAmenities.length > 0 && (
                              <div className="form-section">
                                <h3>Room Amenities</h3>
                                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginTop: "0.5rem" }}>
                                  {amenities.roomAmenities.map((a: any) => (
                                    <label key={a.id} style={{ 
                                      display: "inline-flex", 
                                      alignItems: "center", 
                                      gap: "0.5rem", 
                                      padding: "0.5rem 1rem", 
                                      borderRadius: "100px", 
                                      fontSize: "0.85rem", 
                                      fontWeight: 600,
                                      cursor: "pointer", 
                                      border: `2px solid ${selectedRoomAmenities.includes(a.id) ? "var(--primary)" : "var(--border)"}`,
                                      backgroundColor: selectedRoomAmenities.includes(a.id) ? "rgba(var(--primary-rgb, 59, 130, 246), 0.1)" : "transparent",
                                      color: selectedRoomAmenities.includes(a.id) ? "var(--primary)" : "var(--secondary-foreground)",
                                      transition: "all 0.2s ease"
                                    }}>
                                      <input
                                        type="checkbox"
                                        style={{ display: "none" }}
                                        checked={selectedRoomAmenities.includes(a.id)}
                                        onChange={(e) => {
                                          if (e.target.checked) setSelectedRoomAmenities([...selectedRoomAmenities, a.id]);
                                          else setSelectedRoomAmenities(selectedRoomAmenities.filter(id => id !== a.id));
                                        }}
                                      />
                                      {selectedRoomAmenities.includes(a.id) ? "✓" : "+"} {a.name}
                                    </label>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Section: Pricing */}
                            <div className="form-section">
                              <h3>Hourly Pricing Details</h3>
                              <div className="pricing-grid">
                                <div>
                                  <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", textTransform: "uppercase", opacity: 0.8 }}>3 Hours</label>
                                  <div style={{ position: "relative" }}>
                                    <span style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>$</span>
                                    <input type="number" step="0.01" className="input" style={{ paddingLeft: "1.75rem" }} value={price3} onChange={e => setPrice3(e.target.value)} />
                                  </div>
                                </div>
                                <div>
                                  <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", textTransform: "uppercase", opacity: 0.8 }}>6 Hours</label>
                                  <div style={{ position: "relative" }}>
                                    <span style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>$</span>
                                    <input type="number" step="0.01" className="input" style={{ paddingLeft: "1.75rem" }} value={price6} onChange={e => setPrice6(e.target.value)} />
                                  </div>
                                </div>
                                <div>
                                  <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", textTransform: "uppercase", opacity: 0.8 }}>12 Hours</label>
                                  <div style={{ position: "relative" }}>
                                    <span style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>$</span>
                                    <input type="number" step="0.01" className="input" style={{ paddingLeft: "1.75rem" }} value={price12} onChange={e => setPrice12(e.target.value)} />
                                  </div>
                                </div>
                                <div>
                                  <label style={{ display: "block", marginBottom: "0.4rem", fontSize: "0.75rem", textTransform: "uppercase", opacity: 0.8 }}>Full Day (24h)</label>
                                  <div style={{ position: "relative" }}>
                                    <span style={{ position: "absolute", left: "0.75rem", top: "50%", transform: "translateY(-50%)", opacity: 0.5 }}>$</span>
                                    <input type="number" step="0.01" className="input" style={{ paddingLeft: "1.75rem" }} value={price24} onChange={e => setPrice24(e.target.value)} />
                                  </div>
                                </div>
                              </div>
                              <p style={{ fontSize: "0.75rem", opacity: 0.7, marginTop: "0.5rem" }}>
                                Leave a field empty if you do not offer that stay duration.
                              </p>
                            </div>

                            {/* Section: Media */}
                            {!isEditingRoomId && (
                              <div className="form-section">
                                <h3>Room Media</h3>
                                <div>
                                  <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 600 }}>Featured Room Photo (Optional)</label>
                                  <input
                                    type="file"
                                    id="roomImageUpload"
                                    accept="image/*"
                                    className="input"
                                    onChange={(e) => setRoomImageFile(e.target.files?.[0] || null)}
                                  />
                                  <p style={{ margin: "0.5rem 0 0 0", fontSize: "0.75rem", opacity: 0.7 }}>You can add more gallery photos after creating the room.</p>
                                </div>
                              </div>
                            )}

                            {/* Form Actions */}
                            <div style={{ display: "flex", gap: "0.75rem", paddingTop: "1rem" }}>
                              <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: "1rem" }}>
                                {isEditingRoomId ? "✨ Update Room Details" : "➕ Create Room"}
                              </button>
                              {isEditingRoomId && (
                                <button type="button" className="btn btn-outline" style={{ flex: 1, padding: "1rem" }} onClick={() => {
                                  setIsEditingRoomId(null);
                                  clearRoomForm();
                                }}>
                                  Cancel Editing
                                </button>
                              )}
                            </div>
                          </form>
                        </div>
                      </div>
                    </>
                  )
                )
              )}

              {activeTab === "PROFILE" && (
                <div className="card animate-fade-in">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "2rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                      <h1 style={{ margin: 0, fontSize: "1.75rem", fontWeight: "bold" }}>{userProfile?.name ? `${userProfile.name.split(" ")[0]}'s Dashboard` : "Vendor Dashboard"}</h1>
                    </div>
                    {!vendorProfile?.isArchived && (
                      <a href="/profile" className="btn btn-primary" style={{ textDecoration: "none" }}>
                        ⚙️ Manage Profile
                      </a>
                    )}
                  </div>

                  {userProfile ? (
                    <div style={{ display: "flex", gap: "3rem", flexWrap: "wrap", alignItems: "flex-start" }}>
                      <div style={{
                        width: "150px",
                        height: "150px",
                        borderRadius: "50%",
                        backgroundColor: "white",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        overflow: "hidden",
                        border: "4px solid var(--primary)",
                        boxShadow: "var(--shadow-md)"
                      }}>
                        {userProfile.image ? (
                          <img src={userProfile.image} alt="Profile" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                        ) : (
                          <span style={{ fontSize: "4rem", color: "var(--primary)" }}>
                            {userProfile.name?.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div style={{ flex: 1, display: "grid", gap: "1.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))" }}>
                        <div>
                          <h4 style={{ margin: "0 0 1rem 0", color: "var(--primary)", borderBottom: "1px solid var(--border)", paddingBottom: "0.5rem" }}>Personal Information</h4>
                          <div style={{ display: "grid", gap: "1rem" }}>
                            <div>
                              <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Full Name</label>
                              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                <p style={{ fontWeight: "600", margin: 0 }}>{userProfile.name}</p>
                                {userProfile.isVerified ? (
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
                              <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Email</label>
                              <p style={{ fontWeight: "600", margin: 0 }}>{userProfile.email}</p>
                            </div>
                            <div>
                              <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Phone</label>
                              <p style={{ fontWeight: "600", margin: 0 }}>{userProfile.phone || "Not provided"}</p>
                            </div>
                          </div>
                        </div>

                        <div>
                          <h4 style={{ margin: "0 0 1rem 0", color: "var(--primary)", borderBottom: "1px solid var(--border)", paddingBottom: "0.5rem" }}>Business Information</h4>
                          <div style={{ display: "grid", gap: "1rem" }}>
                            <div>
                              <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Business Name</label>
                              <p style={{ fontWeight: "600", margin: 0 }}>{vendorProfile?.businessName || "Not set"}</p>
                            </div>
                            <div>
                              <label style={{ fontSize: "0.875rem", color: "var(--secondary-foreground)", display: "block" }}>Approval Status</label>
                              <span style={{
                                padding: "0.25rem 0.75rem",
                                backgroundColor: vendorProfile?.approvalStatus === "APPROVED" ? "var(--success)" : "var(--secondary)",
                                borderRadius: "1rem",
                                fontSize: "0.75rem",
                                fontWeight: "bold",
                                color: vendorProfile?.approvalStatus === "APPROVED" ? "white" : "var(--foreground)"
                              }}>{vendorProfile?.approvalStatus || "PENDING"}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ID Verification Section integrated into Vendor Profile */}
                      <div style={{ backgroundColor: "var(--secondary-alpha)", padding: "2rem", borderRadius: "var(--radius)", border: "1px solid var(--border)" }}>
                        <h3 style={{ marginTop: 0, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          🛡️ Identity Verification
                        </h3>

                        <div style={{ display: "grid", gap: "2.5rem", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))" }}>
                          {/* Upload Form */}
                          <div>
                            <p style={{ fontSize: "0.9rem", color: "var(--secondary-foreground)", marginBottom: "1.5rem" }}>
                              Upload an official ID (Passport, National ID, or License) to verify your identity.
                            </p>

                            <label className="label">Select Document Type</label>
                            <select className="input" value={docType} onChange={e => setDocType(e.target.value)} disabled={uploadingId} style={{ marginBottom: "1rem" }}>
                              <option value="PASSPORT">Passport</option>
                              <option value="CITIZENSHIP">Citizenship</option>
                              <option value="NATIONAL_ID">National ID</option>
                              <option value="DRIVING_LICENSE">Driving License</option>
                              <option value="OTHER">Other</option>
                            </select>

                            <div style={{ position: "relative" }}>
                              <input type="file" id="id-upload-vendor" hidden onChange={handleIdUpload} accept="image/*,.pdf" disabled={uploadingId} />
                              <label htmlFor="id-upload-vendor" className="btn btn-outline" style={{ cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", width: "100%", padding: "1rem" }}>
                                {uploadingId ? "⏳ Uploading..." : "📤 Click to Upload Document"}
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

                      {/* Danger Zone */}
                      <div style={{
                        marginTop: "3rem",
                        padding: "2rem",
                        borderRadius: "var(--radius)",
                        border: "1px solid #fee2e2",
                        backgroundColor: "#fef2f2",
                        width: "100%"
                      }}>
                        <h3 style={{ marginTop: 0, marginBottom: "1rem", color: "#991b1b", display: "flex", alignItems: "center", gap: "0.5rem" }}>
                          ⚠️ Danger Zone
                        </h3>
                        <p style={{ fontSize: "0.9rem", color: "#b91c1c", marginBottom: "1.5rem" }}>
                          Once you delete your profile, all your listings will be suspended. Verified vendors must request deletion which requires administrative approval.
                        </p>

                        {!vendorProfile?.isArchived && (
                          vendorProfile?.deletionRequest ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                              <div style={{ padding: "1rem", backgroundColor: "white", borderRadius: "var(--radius)", border: "1px solid #fca5a5", color: "#991b1b", fontWeight: "600" }}>
                                📨 Deletion Request Pending Admin Approval
                              </div>
                              <button onClick={handleCancelDeletionRequest} className="btn" style={{ backgroundColor: "var(--secondary)", color: "var(--foreground)", alignSelf: "flex-start" }}>
                                Cancel Deletion Request
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={handleDeleteProfile}
                              className="btn"
                              style={{ backgroundColor: "#dc2626", color: "white", padding: "0.75rem 1.5rem" }}
                            >
                              {vendorProfile?.approvalStatus === "APPROVED" ? "Request Profile Deletion" : "Delete My Profile"}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  ) : (
                    <p>Loading profile details...</p>
                  )}
                </div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  );
}
