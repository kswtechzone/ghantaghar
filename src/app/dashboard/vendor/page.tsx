"use client";

import { useEffect, useState } from "react";
import ManageBlogsTab from "@/components/ManageBlogsTab";

export default function VendorDashboard() {
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [vendorProfile, setVendorProfile] = useState<any>(null);
  const [locations, setLocations] = useState<any[]>([]);
  const [amenities, setAmenities] = useState<any>({ hotelAmenities: [], roomAmenities: [] });

  const [selectedHotelAmenities, setSelectedHotelAmenities] = useState<string[]>([]);
  const [selectedRoomAmenities, setSelectedRoomAmenities] = useState<string[]>([]);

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

  // New Room state
  const [roomTitle, setRoomTitle] = useState("");
  const [roomCategory, setRoomCategory] = useState("STANDARD");
  const [roomDesc, setRoomDesc] = useState("");
  const [price3, setPrice3] = useState("");
  const [price6, setPrice6] = useState("");
  const [price12, setPrice12] = useState("");
  const [price24, setPrice24] = useState("");
  const [roomImageFile, setRoomImageFile] = useState<File | null>(null);

  // Layout tabs
  const [activeTab, setActiveTab] = useState("OVERVIEW"); // OVERVIEW, PROPERTY, BOOKINGS, REVIEWS
  const [analytics, setAnalytics] = useState<any>(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const [reviews, setReviews] = useState<any[]>([]);
  const [searchBookingId, setSearchBookingId] = useState("");

  // Reject Booking State
  const [activeRejectBookingId, setActiveRejectBookingId] = useState<string | null>(null);
  const [rejectReasonType, setRejectReasonType] = useState("");
  const [rejectReasonText, setRejectReasonText] = useState("");

  // Gallery State
  const [uploadingGallery, setUploadingGallery] = useState(false);

  const fetchHotels = () => {
    fetch("/api/vendor/hotels")
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) setHotels(data);
        setLoading(false);
      });
  };

  const fetchProfile = () => {
    fetch("/api/vendor/profile")
      .then(res => res.json())
      .then(data => {
        if(data && data.approvalStatus) setVendorProfile(data);
      });
  };

  const fetchLocations = () => {
    fetch("/api/locations")
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) setLocations(data);
      });
  };

  const fetchAmenities = () => {
    fetch("/api/amenities")
      .then(res => res.json())
      .then(data => {
        if(data && data.hotelAmenities) setAmenities(data);
      });
  };

  useEffect(() => {
    fetchHotels();
    fetchProfile();
    fetchLocations();
    fetchAmenities();
  }, []);

  const fetchVendorBookings = () => {
    setLoadingBookings(true);
    fetch("/api/vendor/bookings")
      .then(res => res.json())
      .then(data => {
        if(Array.isArray(data)) setBookings(data);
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
      setReviews(allReviews.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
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
    } catch(err) {
      console.error("Fetch error", err);
      alert("Network error occurred.");
    }
  };

  const handleGalleryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const hotelId = hotels[0].id;

    setUploadingGallery(true);
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch(`/api/vendor/hotels/${hotelId}/gallery`, {
        method: "POST",
        body: formData
      });
      if (res.ok) {
        fetchHotels(); // refresh
      } else {
        alert("Failed to upload image.");
      }
    } catch(err) {
      console.error(err);
      alert("Error uploading image");
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleDeleteGalleryImage = async (imageId: string) => {
    if (!confirm("Are you sure you want to delete this image?")) return;
    const hotelId = hotels[0].id;
    try {
       const res = await fetch(`/api/vendor/hotels/${hotelId}/gallery`, {
         method: "DELETE",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ imageId })
       });
       if (res.ok) fetchHotels();
    } catch(e) { console.error(e); }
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
    } catch(err) {
      console.error(err);
      alert("An error occurred");
    }
  }

  const handleDeleteHotel = async (hotelId: string) => {
    if(!confirm("Are you sure you want to delete this property? This will remove all associated rooms and bookings.")) return;
    try {
      const res = await fetch(`/api/vendor/hotels/${hotelId}`, { method: "DELETE" });
      if (res.ok) {
        setHotels([]);
        fetchHotels();
      } else {
        const err = await res.json();
        alert(err.error || "Failed to delete");
      }
    } catch(err) {
      console.error(err);
    }
  };

  const handleRequestDeletion = async (hotelId: string) => {
    if(!confirm("Are you sure you want to request deletion of this property? Admin approval is required.")) return;
    try {
      const res = await fetch(`/api/vendor/hotels/${hotelId}`, { 
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ deletionRequest: true }) 
      });
      if (res.ok) {
        fetchHotels();
        alert("Deletion request sent to admin.");
      } else {
        const err = await res.json();
        alert(err.error || "Failed to request deletion");
      }
    } catch(err) {
      console.error(err);
    }
  };

  const startEditProperty = () => {
    const h = hotels[0];
    setNewHotelName(h.name);
    setNewHotelCountry(h.country);
    setNewHotelDistrict(h.district);
    setNewHotelCity(h.city);
    setNewHotelStreet(h.street);
    setNewHotelDesc(h.description);
    setIsEditingProperty(true);
  };

  const handleUpdateProperty = async () => {
    const hotelId = hotels[0].id;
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
          description: newHotelDesc
        })
      });
      if(res.ok) {
        setIsEditingProperty(false);
        fetchHotels();
      } else {
        const err = await res.json();
        alert(err.error);
      }
    } catch(err) {
       console.error(err);
    }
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
            price3hr: parseFloat(price3),
            price6hr: parseFloat(price6),
            price12hr: parseFloat(price12),
            price24hr: parseFloat(price24),
          },
          amenities: selectedRoomAmenities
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
          } catch(err) {
            console.error("Failed to upload image", err);
          }
        }

        setRoomTitle(""); setRoomDesc(""); setPrice3(""); setPrice6(""); setPrice12(""); setPrice24("");
        setRoomImageFile(null);
        fetchHotels(); // refresh data
      } else {
        const errData = await res.json();
        alert("Failed: " + errData.error);
      }
    } catch(err) {
      console.error(err);
    }
  }

  return (
    <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>
      <h1 style={{ marginBottom: "2rem" }}>Vendor Dashboard</h1>

      <div style={{ display: "grid", gap: "2rem", gridTemplateColumns: "1fr 3fr" }}>
        
        {/* Sidebar */}
        <div className="card">
          <ul style={{ listStyle: "none", display: "flex", flexDirection: "column", gap: "1rem", padding: 0 }}>
            <li>
              <button 
                onClick={() => setActiveTab("OVERVIEW")}
                className={activeTab === "OVERVIEW" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "OVERVIEW" ? "" : "none" }}>
                📊 Overview & Analytics
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("PROPERTY")}
                className={activeTab === "PROPERTY" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "PROPERTY" ? "" : "none" }}>
                🏨 My Hotel Property
              </button>
            </li>
            <li>
              <button 
                onClick={() => setActiveTab("BOOKINGS")}
                className={activeTab === "BOOKINGS" ? "btn" : "btn btn-outline"} 
                style={{ width: "100%", justifyContent: "flex-start", border: activeTab === "BOOKINGS" ? "" : "none" }}>
                Incoming Bookings
              </button>
            </li>
            <li>
            <button 
              className={`btn ${activeTab === "REVIEWS" ? "btn-primary" : "btn-outline"}`}
              style={{ width: "100%", justifyContent: "flex-start", marginBottom: "0.5rem" }}
              onClick={() => setActiveTab("REVIEWS")}
            >📝 View Reviews</button>
            <button 
              className={`btn ${activeTab === "BLOGS" ? "btn-primary" : "btn-outline"}`}
              style={{ width: "100%", justifyContent: "flex-start" }}
              onClick={() => setActiveTab("BLOGS")}
            >✍️ My Blogs</button>
            </li>
          </ul>
        </div>

        {/* Content */}
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          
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
                   <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1.5rem" }}>
                     <div style={{ 
                        padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--border)", 
                        background: "linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(59, 130, 246, 0.05) 100%)",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)", transition: "transform 0.2s"
                     }} className="hoverable-card">
                       <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Total Earnings</h3>
                       <p style={{ margin: 0, fontSize: "2.5rem", fontWeight: "bold", color: "var(--foreground)" }}>
                         ${analytics.totalEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                       </p>
                     </div>

                     <div style={{ 
                        padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--border)", 
                        background: "linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(16, 185, 129, 0.05) 100%)",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)", transition: "transform 0.2s"
                     }} className="hoverable-card">
                       <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Accepted Bookings</h3>
                       <p style={{ margin: 0, fontSize: "2.5rem", fontWeight: "bold", color: "var(--success)" }}>
                         {analytics.acceptedBookings}
                       </p>
                     </div>

                     <div style={{ 
                        padding: "1.5rem", borderRadius: "12px", border: "1px solid var(--border)", 
                        background: "linear-gradient(135deg, rgba(245, 158, 11, 0.1) 0%, rgba(245, 158, 11, 0.05) 100%)",
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)", transition: "transform 0.2s"
                     }} className="hoverable-card">
                       <h3 style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: "var(--secondary-foreground)", textTransform: "uppercase", letterSpacing: "0.5px" }}>Pending Requests</h3>
                       <p style={{ margin: 0, fontSize: "2.5rem", fontWeight: "bold", color: "#F59E0B" }}>
                         {analytics.pendingBookings}
                       </p>
                     </div>
                   </div>

                   {/* Secondary Info Line */}
                   <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "1.5rem" }}>
                      <div style={{ padding: "1.25rem", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                         <span style={{ fontWeight: 600 }}>Total Life Time Bookings</span>
                         <span style={{ fontSize: "1.25rem", fontWeight: "bold" }}>{analytics.totalBookings}</span>
                      </div>
                      <div style={{ padding: "1.25rem", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                         <span style={{ fontWeight: 600 }}>Total Properties Active</span>
                         <span style={{ fontSize: "1.25rem", fontWeight: "bold" }}>{analytics.totalHotels}</span>
                      </div>
                      <div style={{ padding: "1.25rem", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                         <span style={{ fontWeight: 600 }}>Total Rooms</span>
                         <span style={{ fontSize: "1.25rem", fontWeight: "bold" }}>{analytics.totalRooms}</span>
                      </div>
                   </div>
                   
                   {analytics.unfulfilledBookings > 0 && (
                     <div style={{ padding: "1rem", borderRadius: "var(--radius)", border: "1px dashed var(--destructive)", color: "var(--destructive)", background: "rgba(239, 68, 68, 0.05)", fontSize: "0.875rem" }}>
                        <strong>Note:</strong> You have {analytics.unfulfilledBookings} cancelled or rejected bookings historically.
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
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
                <h2 style={{ margin: 0 }}>Incoming Bookings</h2>
                <input 
                  type="text" 
                  className="input" 
                  placeholder="Search by Booking ID..." 
                  style={{ width: "250px" }}
                  value={searchBookingId}
                  onChange={e => setSearchBookingId(e.target.value)}
                />
              </div>
              {loadingBookings ? <p>Loading...</p> : bookings.length === 0 ? <p>No bookings yet.</p> : (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {bookings.filter(b => b.id.toLowerCase().includes(searchBookingId.toLowerCase())).map(book => (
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
                          User: {book.user?.name} | Email: {book.user?.email} | Total: <strong style={{color: "var(--foreground)"}}>${book.totalPrice}</strong>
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
                  ))}
                  {bookings.length > 0 && bookings.filter(b => b.id.toLowerCase().includes(searchBookingId.toLowerCase())).length === 0 && (
                    <p style={{ color: "var(--secondary-foreground)", textAlign: "center", padding: "2rem" }}>No bookings match that ID.</p>
                  )}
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
            hotels.length === 0 ? (
              <div className="card">
                <h2>Set up Your Hotel</h2>
                <p style={{ color: "var(--secondary-foreground)", marginBottom: "1rem" }}>You need to configure your hotel property first before adding rooms.</p>
                <form onSubmit={handleCreateHotel} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
                  <input required type="text" placeholder="Hotel Name" className="input" value={newHotelName} onChange={e => setNewHotelName(e.target.value)} />
                  
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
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
                    <input type="url" placeholder="Google Maps Link (Optional)" className="input" value={newHotelMapLink} onChange={e => setNewHotelMapLink(e.target.value)} />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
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
                  
                  {amenities.hotelAmenities && amenities.hotelAmenities.length > 0 && (
                    <div>
                      <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Hotel Amenities</label>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", backgroundColor: "var(--secondary)", padding: "1rem", borderRadius: "var(--radius)" }}>
                        {amenities.hotelAmenities.map((a: any) => (
                          <label key={a.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.9rem" }}>
                            <input 
                              type="checkbox" 
                              checked={selectedHotelAmenities.includes(a.id)}
                              onChange={(e) => {
                                if (e.target.checked) setSelectedHotelAmenities([...selectedHotelAmenities, a.id]);
                                else setSelectedHotelAmenities(selectedHotelAmenities.filter(id => id !== a.id));
                              }}
                            />
                            {a.name}
                          </label>
                        ))}
                      </div>
                    </div>
                  )}

                  <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start" }}>Create My Hotel</button>
                </form>
              </div>
            ) : (
              // VENDOR ALREADY HAS A HOTEL
              <>
                <div className="card" style={{ borderLeft: "4px solid var(--primary)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
                    {isEditingProperty ? (
                      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "1rem" }}>
                        <input className="input" value={newHotelName} onChange={e=>setNewHotelName(e.target.value)} placeholder="Property Name"/>
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                          <input className="input" value={newHotelCountry || ""} disabled placeholder="Country" style={{ cursor: "not-allowed", opacity: 0.7 }}/>
                          <input className="input" value={newHotelDistrict || ""} disabled placeholder="District/State" style={{ cursor: "not-allowed", opacity: 0.7 }}/>
                          <input className="input" value={newHotelCity || ""} disabled placeholder="City" style={{ cursor: "not-allowed", opacity: 0.7 }}/>
                          <input className="input" value={newHotelStreet} onChange={e=>setNewHotelStreet(e.target.value)} placeholder="Street Address"/>
                        </div>
                        <textarea className="input" value={newHotelDesc} onChange={e=>setNewHotelDesc(e.target.value)} placeholder="Description" rows={3}></textarea>
                        <div style={{ display: "flex", gap: "0.5rem" }}>
                          <button className="btn btn-primary" onClick={handleUpdateProperty}>Save Changes</button>
                          <button className="btn btn-outline" onClick={() => setIsEditingProperty(false)}>Cancel</button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <h2 style={{ margin: "0 0 0.25rem 0" }}>{hotels[0].name}</h2>
                          <p style={{ margin: 0, color: "var(--secondary-foreground)" }}>📍 {hotels[0].street ? `${hotels[0].street}, ` : ''}{hotels[0].city}, {hotels[0].country}</p>
                          <p style={{ marginTop: "1rem" }}>{hotels[0].description}</p>
                        </div>
                        <div style={{ display: "flex", gap: "0.5rem", flexDirection: "column", alignItems: "flex-end" }}>
                          
                          {/* Exposed Edit Property to everyone */}
                          <button onClick={startEditProperty} className="btn btn-outline" style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", width: "100%" }}>Edit Property</button>

                          {vendorProfile?.approvalStatus === "APPROVED" ? (
                             hotels[0].deletionRequest ? (
                                <span style={{ padding: "0.25rem 0.5rem", fontSize: "0.75rem", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)" }}>
                                  Deletion Pending Admin Approval
                                </span>
                             ) : (
                                <button onClick={() => handleRequestDeletion(hotels[0].id)} className="btn btn-outline" style={{ color: "var(--destructive)", borderColor: "var(--destructive)", padding: "0.25rem 0.5rem", fontSize: "0.75rem" }}>
                                  Request to Delete
                                </button>
                             )
                          ) : (
                            <>
                              <button onClick={() => handleDeleteHotel(hotels[0].id)} className="btn btn-outline" style={{ color: "var(--destructive)", borderColor: "var(--destructive)", padding: "0.25rem 0.5rem", fontSize: "0.75rem", width: "100%" }}>Delete Property</button>
                            </>
                          )}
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
                        style={{ display: "none" }} 
                        onChange={handleGalleryImageUpload} 
                        disabled={uploadingGallery} 
                      />
                      <label htmlFor="galleryUpload" className="btn btn-outline" style={{ cursor: "pointer", margin: 0 }}>
                        {uploadingGallery ? "..." : "+ Add Photo"}
                      </label>
                    </div>
                  </div>

                  {hotels[0].images && hotels[0].images.length > 0 ? (
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "1rem" }}>
                       {hotels[0].images.map((img: any) => (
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
                  <h2>Rooms ({hotels[0].rooms?.length || 0})</h2>
                  
                  {hotels[0].rooms && hotels[0].rooms.length > 0 && (
                    <div style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1.5rem", marginBottom: "2rem" }}>
                      {hotels[0].rooms.map((room: any) => (
                        <div key={room.id} style={{ padding: "1rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                          <div>
                            <h4 style={{ margin: "0 0 0.25rem 0" }}>{room.title} <span style={{ fontSize: "0.75rem", fontWeight: "normal", padding: "0.15rem 0.4rem", background: "var(--secondary)", borderRadius: "var(--radius)"}}>{room.category}</span></h4>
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
                                  if(!file) return;
                                  
                                  const formData = new FormData();
                                  formData.append("file", file);
                                  formData.append("roomId", room.id);
                                  
                                  try {
                                    const res = await fetch("/api/vendor/rooms/images", {
                                      method: "POST",
                                      body: formData
                                    });
                                    if(res.ok) {
                                      fetchHotels(); // refresh to show image
                                    } else {
                                      alert("Upload failed");
                                    }
                                  } catch(err) { console.error(err) }
                                }}
                              />
                            </label>
                            <button className="btn btn-outline" style={{ padding: "0.25rem 0.75rem", fontSize: "0.875rem" }}>Edit</button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <div style={{ borderTop: "1px solid var(--border)", paddingTop: "1.5rem", marginTop: "1.5rem" }}>
                    <h3>Add New Room</h3>
                    <form onSubmit={(e) => handleAddRoom(e, hotels[0].id)} style={{ display: "flex", flexDirection: "column", gap: "1rem", marginTop: "1rem" }}>
                      
                      <div style={{ display: "flex", gap: "1rem" }}>
                        <div style={{ flex: 2 }}>
                          <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Room Title</label>
                          <input required type="text" placeholder="e.g. Deluxe Suite with City View" className="input" value={roomTitle} onChange={e => setRoomTitle(e.target.value)} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Category</label>
                          <select className="input" value={roomCategory} onChange={e => setRoomCategory(e.target.value)}>
                            <option value="STANDARD">Standard</option>
                            <option value="ECONOMIC">Economic</option>
                            <option value="PREMIUM">Premium</option>
                          </select>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Room Description</label>
                        <textarea required placeholder="Describe the room, beds, WiFi, AC..." className="input" rows={2} value={roomDesc} onChange={e => setRoomDesc(e.target.value)} />
                      </div>

                      {amenities.roomAmenities && amenities.roomAmenities.length > 0 && (
                        <div>
                          <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Room Amenities</label>
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem", backgroundColor: "var(--secondary)", padding: "1rem", borderRadius: "var(--radius)" }}>
                            {amenities.roomAmenities.map((a: any) => (
                              <label key={a.id} style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer", fontSize: "0.9rem" }}>
                                <input 
                                  type="checkbox" 
                                  checked={selectedRoomAmenities.includes(a.id)}
                                  onChange={(e) => {
                                    if (e.target.checked) setSelectedRoomAmenities([...selectedRoomAmenities, a.id]);
                                    else setSelectedRoomAmenities(selectedRoomAmenities.filter(id => id !== a.id));
                                  }}
                                />
                                {a.name}
                              </label>
                            ))}
                          </div>
                        </div>
                      )}

                      <div>
                        <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Pricing Configuration</label>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem" }}>
                          <div>
                            <input required type="number" placeholder="3 hrs $" className="input" value={price3} onChange={e => setPrice3(e.target.value)} />
                          </div>
                          <div>
                            <input required type="number" placeholder="6 hrs $" className="input" value={price6} onChange={e => setPrice6(e.target.value)} />
                          </div>
                          <div>
                            <input required type="number" placeholder="12 hrs $" className="input" value={price12} onChange={e => setPrice12(e.target.value)} />
                          </div>
                          <div>
                            <input required type="number" placeholder="24 hrs $" className="input" value={price24} onChange={e => setPrice24(e.target.value)} />
                          </div>
                        </div>
                      </div>

                      <div>
                        <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem" }}>Room Image (Optional)</label>
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="input" 
                          onChange={(e) => setRoomImageFile(e.target.files?.[0] || null)}
                        />
                      </div>

                      <button type="submit" className="btn btn-primary" style={{ alignSelf: "flex-start", marginTop: "0.5rem" }}>Create Room</button>
                    </form>
                  </div>
                </div>
              </>
            )
          )
          )}
        </div>

      </div>
    </div>
  );
}
