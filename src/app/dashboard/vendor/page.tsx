"use client";

import React, { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ManageBlogsTab from "@/components/ManageBlogsTab";
import VendorOverviewTab from "./VendorOverviewTab";
import VendorBookingsTab from "./VendorBookingsTab";
import VendorReviewsTab from "./VendorReviewsTab";
import VendorPropertyTab from "./VendorPropertyTab";
import VendorProfileTab from "./VendorProfileTab";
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

const VENDOR_TABS: TabConfig[] = [
  { id: "OVERVIEW", label: "Overview", icon: "📊" },
  { id: "PROPERTY", label: "My Hotel", icon: "🏨" },
  { id: "BOOKINGS", label: "Bookings", icon: "📋", badgeKey: "pending_bookings" },
  { id: "REVIEWS", label: "Reviews", icon: "📝" },
  { id: "BLOGS", label: "Blogs", icon: "✍️", badgeKey: "blogs_count" },
  { id: "PROFILE", label: "Profile", icon: "👤" },
];


export default function VendorDashboard() {
  const [hotels, setHotels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [vendorProfile, setVendorProfile] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<any>(null);
  const [locations, setLocations] = useState<any[]>([]);
  const [amenities, setAmenities] = useState<any>({ hotelAmenities: [], roomAmenities: [] });
  const [isMobile, setIsMobile] = useState(false);
  const [hasMounted, setHasMounted] = useState(false);

  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    confirmText?: string;
    isDestructive?: boolean;
    onConfirm: () => void;
  }>({ isOpen: false, title: "", message: "", onConfirm: () => {} });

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
  const [dynamicPricing, setDynamicPricing] = useState<any[]>([]);


  // Layout tabs
  const [activeTab, setActiveTab] = useState("OVERVIEW"); // OVERVIEW, PROPERTY, BOOKINGS, REVIEWS
  const [analytics, setAnalytics] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [blogs, setBlogs] = useState<any[]>([]);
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

  const fetchHotels = (signal?: AbortSignal) => {
    fetch("/api/vendor/hotels", { signal })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setHotels(data);
        else if (data.error) setError(data.error);
        setLoading(false);
      }).catch(err => {
        if (err.name === 'AbortError') return;
        console.error(err);
        setError("Unable to connect to your property records.");
        setLoading(false);
      });
  };

  const fetchProfile = (signal?: AbortSignal) => {
    fetch("/api/user/profile", { signal })
      .then(res => res.json())
      .then(data => {
        if (data && data.vendorProfile) {
          setVendorProfile(data.vendorProfile);
          setUserProfile(data);
        }
      }).catch(err => {
        if (err.name === 'AbortError') return;
        console.error(err);
      });
  };

  const fetchLocations = (signal?: AbortSignal) => {
    fetch("/api/locations", { signal })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setLocations(data);
      }).catch(err => {
        if (err.name === 'AbortError') return;
        console.error(err);
      });
  };

  const fetchAmenities = (signal?: AbortSignal) => {
    fetch("/api/amenities", { signal })
      .then(res => res.json())
      .then(data => {
        if (data && data.hotelAmenities) setAmenities(data);
      }).catch(err => {
        if (err.name === 'AbortError') return;
        console.error(err);
      });
  };

  const fetchDocuments = (signal?: AbortSignal) => {
    fetch("/api/user/verification", { signal })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setUserDocs(data);
      }).catch(err => {
        if (err.name === 'AbortError') return;
        console.error(err);
      });
  };

  const fetchPurposes = (signal?: AbortSignal) => {
    fetch("/api/stay-purposes", { signal })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAllPurposes(data);
      }).catch(err => {
        if (err.name === 'AbortError') return;
        console.error(err);
      });
  };

  const fetchBlogs = (signal?: AbortSignal, silent: boolean = false) => {
    fetch("/api/blogs", { signal })
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setBlogs(data);
      }).catch(err => {
        if (err.name === 'AbortError') return;
        console.error(err);
      });
  };

  useEffect(() => {
    setHasMounted(true);
    const controller = new AbortController();

    fetchHotels(controller.signal);
    fetchProfile(controller.signal);
    fetchLocations(controller.signal);
    fetchAmenities(controller.signal);
    fetchPurposes(controller.signal);
    fetchDocuments(controller.signal);
    fetchVendorBookings(controller.signal);
    fetchBlogs(controller.signal);

    // Background polling for badge counts (blogs only now, as requested)
    const interval = setInterval(() => {
      fetchBlogs(controller.signal, true);
    }, 10000);

    const handleResize = () => setIsMobile(window.innerWidth < 1024);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => {
      controller.abort();
      window.removeEventListener("resize", handleResize);
      clearInterval(interval);
    };
  }, []);

  const fetchVendorBookings = (signal?: AbortSignal, silent: boolean = false) => {
    if (!silent) setLoadingBookings(true);
    fetch("/api/vendor/bookings", { signal })
      .then(async res => {
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          const msg = errorData.error || (res.status === 401 ? "Session expired. Please login again." : res.status === 403 ? "Access denied." : "Server error.");
          throw new Error(msg);
        }
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) setBookings(data);
        if (!silent) setLoadingBookings(false);
      })
      .catch(err => {
        if (err.name === 'AbortError') return;
        console.error(err);
        if (!silent) {
          setError(err.message);
          setLoadingBookings(false);
        }
      });
  };

  const fetchAnalytics = (signal?: AbortSignal) => {
    setLoadingAnalytics(true);
    setError(null);
    fetch("/api/vendor/analytics", { signal })
      .then(async res => {
        if (!res.ok) {
          const errorData = await res.json().catch(() => ({}));
          const msg = errorData.error || (res.status === 401 ? "Session expired." : res.status === 403 ? "Access denied." : "Dashboard data currently unavailable.");
          throw new Error(msg);
        }
        return res.json();
      })
      .then(data => {
        setAnalytics(data);
        setLoadingAnalytics(false);
      })
      .catch(err => {
        if (err.name === 'AbortError') return;
        console.error(err);
        setError(err.message);
        setLoadingAnalytics(false);
      });
  };

  useEffect(() => {
    if (activeTab === "OVERVIEW") {
      fetchAnalytics();
    } else if (activeTab === "BOOKINGS") {
      if (bookings.length === 0) fetchVendorBookings();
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
  }, [activeTab]); // Removed hotels from dependencies to avoid redundant fetches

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

  const handleDeleteGalleryImage = (imageId: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "Delete Image",
      message: "Are you sure you want to delete this image?",
      confirmText: "Delete",
      isDestructive: true,
      onConfirm: async () => {
        const hotelId = activeHotels[0].id;
        try {
          const res = await fetch(`/api/vendor/hotels/${hotelId}/gallery`, {
            method: "DELETE",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ imageId })
          });
          if (res.ok) fetchHotels();
        } catch (e) { console.error(e); }
      }
    });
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

  const handleDeleteProfile = () => {
    const isApproved = vendorProfile?.approvalStatus === "APPROVED";
    const msg = isApproved
      ? "Are you sure you want to request profile deletion? Administrators will review your request."
      : "Are you sure you want to archive your profile? This will hide all your listings and you will no longer be able to manage them.";

    setConfirmConfig({
      isOpen: true,
      title: "Delete Profile",
      message: msg,
      confirmText: "Request Deletion",
      isDestructive: true,
      onConfirm: async () => {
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
      }
    });
  };

  const handleCancelDeletionRequest = () => {
    setConfirmConfig({
      isOpen: true,
      title: "Cancel Deletion Request",
      message: "Cancel your deletion request?",
      confirmText: "Yes, Cancel",
      isDestructive: false,
      onConfirm: async () => {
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
      }
    });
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

  const handleDeleteHotel = (hotelId: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "Suspend Property",
      message: "Are you sure you want to suspend this property? It will be hidden from public listings.",
      confirmText: "Suspend",
      isDestructive: true,
      onConfirm: async () => {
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
      }
    });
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
    setDynamicPricing([]);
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
          isVisible: roomIsVisible,
          dynamicPricing: dynamicPricing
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
    if (room.dynamicPricing) {
      setDynamicPricing(room.dynamicPricing);
    } else {
      setDynamicPricing([]);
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
          isVisible: roomIsVisible,
          dynamicPricing: dynamicPricing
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

  const handleDeleteRoom = (roomId: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "Delete Room",
      message: "Are you sure you want to delete this room?",
      confirmText: "Delete",
      isDestructive: true,
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/vendor/rooms/${roomId}`, { method: "DELETE" });
          if (res.ok) fetchHotels();
          else {
            const err = await res.json();
            alert(err.error || "Delete failed");
          }
        } catch (err) { console.error(err); }
      }
    });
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

  const badgeCounts = {
    pending_bookings: bookings.filter(b => b.status === "PENDING").length,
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
        isDestructive={confirmConfig.isDestructive}
      />
      <div className="container animate-fade-in" style={{ padding: "3rem 1rem" }}>

      <Suspense fallback={null}>
        <TabSync onTabChange={setActiveTab} />
      </Suspense>

      {/* Mobile Profile Header */}
      {hasMounted && isMobile && userProfile && (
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

      {hasMounted && isMobile && (
        <DashboardMobileSelector 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          tabs={VENDOR_TABS}
          badges={badgeCounts}
        />
      )}

      <div className="dashboard-layout">

        {/* Sidebar */}
        {!isMobile && (
          <div className="card dashboard-sidebar" style={{ padding: "0.75rem" }}>
            {VENDOR_TABS.map((tab, index) => {
              const count = tab.badgeKey ? (badgeCounts as any)[tab.badgeKey] : 0;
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

              // Add divider after Overview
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
          </div>
        )}


        {/* Content */}
        <div className="dashboard-content-area" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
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

              {error ? (
                <div className="card animate-fade-in" style={{ 
                  textAlign: "center", 
                  padding: "4rem 2rem",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "1.5rem",
                  backgroundColor: "rgba(239, 68, 68, 0.02)",
                  border: "1px solid rgba(239, 68, 68, 0.1)"
                }}>
                  <div style={{ fontSize: "3rem" }}>🛰️</div>
                  <h3 style={{ margin: 0 }}>Dashboard Connectivity Issue</h3>
                  <p style={{ color: "var(--secondary-foreground)", maxWidth: "400px", margin: 0 }}>{error}</p>
                  <button 
                    onClick={() => { setError(null); fetchAnalytics(); fetchHotels(); }}
                    className="btn btn-primary"
                  >
                    🔄 Try Again
                  </button>
                </div>
              ) : (
                <>
                  {activeTab === "OVERVIEW" && (
                    <VendorOverviewTab
                      analytics={analytics}
                      loadingAnalytics={loadingAnalytics}
                      fetchAnalytics={fetchAnalytics}
                    />
                  )}

              {activeTab === "BLOGS" && <ManageBlogsTab isAdmin={false} />}

              {activeTab === "BOOKINGS" && (
                <VendorBookingsTab
                  bookingFilter={bookingFilter}
                  setBookingFilter={setBookingFilter}
                  searchBookingId={searchBookingId}
                  setSearchBookingId={setSearchBookingId}
                  loadingBookings={loadingBookings}
                  fetchBookings={fetchVendorBookings}
                  bookings={bookings}
                  activeRejectBookingId={activeRejectBookingId}
                  setActiveRejectBookingId={setActiveRejectBookingId}
                  rejectReasonType={rejectReasonType}
                  setRejectReasonType={setRejectReasonType}
                  rejectReasonText={rejectReasonText}
                  setRejectReasonText={setRejectReasonText}
                  handleUpdateBookingStatus={handleUpdateBookingStatus}
                />
              )}

              {activeTab === "REVIEWS" && (
                <VendorReviewsTab reviews={reviews} />
              )}

              {activeTab === "PROPERTY" && (
                <VendorPropertyTab
                  hasMounted={hasMounted}
                  isMobile={isMobile}
                  loading={loading}
                  activeHotels={activeHotels}
                  hasSuspended={hasSuspended}
                  locations={locations}
                  amenities={amenities}
                  allPurposes={allPurposes}
                  newHotelName={newHotelName}
                  setNewHotelName={setNewHotelName}
                  newHotelCountry={newHotelCountry}
                  setNewHotelCountry={setNewHotelCountry}
                  newHotelDistrict={newHotelDistrict}
                  setNewHotelDistrict={setNewHotelDistrict}
                  newHotelCity={newHotelCity}
                  setNewHotelCity={setNewHotelCity}
                  newHotelStreet={newHotelStreet}
                  setNewHotelStreet={setNewHotelStreet}
                  newHotelZipCode={newHotelZipCode}
                  setNewHotelZipCode={setNewHotelZipCode}
                  newHotelMapLink={newHotelMapLink}
                  setNewHotelMapLink={setNewHotelMapLink}
                  newHotelDesc={newHotelDesc}
                  setNewHotelDesc={setNewHotelDesc}
                  setNewHotelCover={setNewHotelCover}
                  setNewHotelRegDoc={setNewHotelRegDoc}
                  selectedPurposes={selectedPurposes}
                  setSelectedPurposes={setSelectedPurposes}
                  selectedHotelAmenities={selectedHotelAmenities}
                  setSelectedHotelAmenities={setSelectedHotelAmenities}
                  isEditingProperty={isEditingProperty}
                  setIsEditingProperty={setIsEditingProperty}
                  startEditProperty={startEditProperty}
                  handleUpdateProperty={handleUpdateProperty}
                  handleCreateHotel={handleCreateHotel}
                  uploadingGallery={uploadingGallery}
                  handleGalleryImageUpload={handleGalleryImageUpload}
                  handleDeleteGalleryImage={handleDeleteGalleryImage}
                  handleToggleRoomVisibility={handleToggleRoomVisibility}
                  handleEditRoom={handleEditRoom}
                  handleDeleteRoom={handleDeleteRoom}
                  isEditingRoomId={isEditingRoomId}
                  setIsEditingRoomId={setIsEditingRoomId}
                  clearRoomForm={clearRoomForm}
                  handleAddRoom={handleAddRoom}
                  handleUpdateRoom={handleUpdateRoom}
                  roomTitle={roomTitle}
                  setRoomTitle={setRoomTitle}
                  roomCategory={roomCategory}
                  setRoomCategory={setRoomCategory}
                  roomDesc={roomDesc}
                  setRoomDesc={setRoomDesc}
                  roomIsVisible={roomIsVisible}
                  setRoomIsVisible={setRoomIsVisible}
                  selectedRoomAmenities={selectedRoomAmenities}
                  setSelectedRoomAmenities={setSelectedRoomAmenities}
                  price3={price3}
                  setPrice3={setPrice3}
                  price6={price6}
                  setPrice6={setPrice6}
                  price12={price12}
                  setPrice12={setPrice12}
                  price24={price24}
                  setPrice24={setPrice24}
                  setRoomImageFile={setRoomImageFile}
                  dynamicPricing={dynamicPricing}
                  setDynamicPricing={setDynamicPricing}
                  fetchHotels={fetchHotels}
                />

              )}

              {activeTab === "PROFILE" && (
                <VendorProfileTab
                  userProfile={userProfile}
                  vendorProfile={vendorProfile}
                  docType={docType}
                  setDocType={setDocType}
                  uploadingId={uploadingId}
                  handleIdUpload={handleIdUpload}
                  userDocs={userDocs}
                  handleCancelDeletionRequest={handleCancelDeletionRequest}
                  handleDeleteProfile={handleDeleteProfile}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
      </div>
    </div>
    </>
  );
}
