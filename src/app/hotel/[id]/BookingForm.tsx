"use client";

import { useState, useEffect } from "react";
import LoginPromptModal from "@/components/LoginPromptModal";
import BookingConflictModal from "@/components/BookingConflictModal";
 
const TIME_OPTIONS = Array.from({ length: 96 }, (_, i) => {
  const h = Math.floor(i / 4).toString().padStart(2, '0');
  const m = ((i % 4) * 15).toString().padStart(2, '0');
  const hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return { value: `${h}:${m}`, label: `${displayHour}:${m} ${ampm}` };
});

export default function BookingForm({ 
  roomId, 
  pricing, 
  dynamicPricing = [],
  initialDate,
  initialTime,
  initialDuration,
  initialCheckout,
  initialPurposeId,
  availablePurposes = []
}: { 
  roomId: string, 
  pricing: any, 
  dynamicPricing?: any[],
  initialDate?: string,
  initialTime?: string,
  initialDuration?: string,
  initialCheckout?: string,
  initialPurposeId?: string,
  availablePurposes?: any[]
}) {
  const [checkInDate, setCheckInDate] = useState(initialDate || new Date().toISOString().split('T')[0]);
  
  const getActivePricing = () => {
    if (!checkInDate) return pricing;
    const dateStr = checkInDate;
    const dayOfWeek = new Date(checkInDate).getDay();

    // Specific Date rule first
    const dateRule = dynamicPricing.find((p: any) => p.type === "DATE" && p.date === dateStr);
    if (dateRule) return dateRule;

    // Day of Week rule second
    const dayRule = dynamicPricing.find((p: any) => p.type === "DAY" && p.dayOfWeek === dayOfWeek);
    if (dayRule) return dayRule;

    return pricing;
  };

  const currentPricing = getActivePricing();
  const isDynamic = currentPricing.id !== pricing.id;

  const availableDurations = [
    currentPricing.price3hr ? "3hr" : null,
    currentPricing.price6hr ? "6hr" : null,
    currentPricing.price12hr ? "12hr" : null,
    currentPricing.price24hr ? "24hr" : null
  ].filter(Boolean);

  const [duration, setDuration] = useState(initialDuration && availableDurations.includes(initialDuration) ? initialDuration : (availableDurations[0] || "3hr"));
  
  const [checkInTime, setCheckInTime] = useState(initialTime || "12:00");
  const [checkOutDate, setCheckOutDate] = useState(initialCheckout || ""); 

  // Sync duration if current pricing changes and previous duration is no longer available
  useEffect(() => {
    if (!availableDurations.includes(duration)) {
      setDuration(availableDurations[0] || "3hr");
    }
  }, [checkInDate]);


  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [purposeId, setPurposeId] = useState(initialPurposeId || "");
  const [status, setStatus] = useState(""); // loading, success, error
  const [isUserVerified, setIsUserVerified] = useState<boolean | null>(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [userAddress, setUserAddress] = useState({ address: "", city: "", district: "", zipCode: "" });
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [showConflictModal, setShowConflictModal] = useState(false);
  const [conflictData, setConflictData] = useState<{ message: string, suggestions: string[] }>({ message: "", suggestions: [] });

  const handleSelectTime = (date: string, time: string) => {
    setCheckInDate(date);
    setCheckInTime(time);
    setShowConflictModal(false);
  };

  useEffect(() => {
    // Check if user is verified and get profile data
    setLoadingProfile(true);
    fetch("/api/user/profile")
      .then(res => res.json())
      .then(data => {
        if (data) {
          if (typeof data.isVerified === 'boolean') {
            setIsUserVerified(data.isVerified);
          }
          setUserAddress({
            address: data.address || "",
            city: data.city || "",
            district: data.district || "",
            zipCode: data.zipCode || ""
          });
        }
      })
      .catch(() => setIsUserVerified(null))
      .finally(() => setLoadingProfile(false));
  }, []);

  const [userDocuments, setUserDocuments] = useState<any[]>([]);
  const [shareDocument, setShareDocument] = useState(false);

  useEffect(() => {
    fetch("/api/user/verification")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setUserDocuments(data);
      })
      .catch(console.error);
  }, []);

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!checkInDate || !checkInTime) return alert("Please select date and time");

    const combinedStartTime = `${checkInDate}T${checkInTime}`;

    setStatus("loading");
    try {
      let docUrl = null;
      if (shareDocument && userDocuments.length > 0) {
        // Use the most recent document
        docUrl = userDocuments[0].documentUrl;
      }

      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          roomId, 
          startTime: parseInt(duration) >= 24 ? `${checkInDate}T12:00` : combinedStartTime, 
          durationType: duration,
          numAdults: adults,
          numChildren: children,
          purposeId,
          attachedDocument: docUrl
        })
      });

      if (res.status === 401) {
        setShowLoginModal(true);
        setStatus("idle");
        return;
      }

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        if (res.status === 409) {
          setConflictData({ 
            message: data.message || "There is a booking conflict for this time slot.", 
            suggestions: data.suggestions || [] 
          });
          setShowConflictModal(true);
          setStatus("idle");
          return;
        }
        throw new Error(data.error || "Failed to book (Are you logged in as USER?)");
      }
      setStatus("success");
    } catch (err: any) {
      if (status !== "idle") {
        alert(err.message);
      }
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div style={{ padding: "1rem", backgroundColor: "var(--success)", color: "white", borderRadius: "var(--radius)", textAlign: "center" }}>
        Booking successfully placed! Check your User Dashboard.
      </div>
    );
  }
  const isSelected = (val: string) => {
    if (val === "long") return parseInt(duration) >= 24;
    return duration === val;
  };

  const Tile = ({ val, label, price }: { val: string, label: string, price: number }) => (
    <div 
      onClick={() => {
        if (val === "long") {
          setDuration("24hr");
          if(!checkOutDate) {
            const d = new Date(checkInDate);
            d.setDate(d.getDate() + 1);
            setCheckOutDate(d.toISOString().split('T')[0]);
          }
        } else {
          setDuration(val);
        }
      }}
      style={{ 
        flex: 1,
        minWidth: "100px",
        padding: "1rem", 
        border: isSelected(val) ? "2px solid var(--primary)" : "1px solid var(--border)", 
        borderRadius: "var(--radius-xl)", 
        textAlign: "center",
        cursor: "pointer",
        backgroundColor: isSelected(val) ? "rgba(var(--primary-rgb), 0.05)" : "var(--card)",
        transition: "all 0.2s ease",
        transform: isSelected(val) ? "scale(1.02)" : "scale(1)",
        boxShadow: isSelected(val) ? "var(--shadow-md)" : "none",
        position: "relative"
      }}
      className="hoverable-card"
    >
      {isSelected(val) && (
        <span style={{ position: "absolute", top: "-10px", right: "-10px", backgroundColor: "var(--primary)", color: "white", borderRadius: "50%", width: "20px", height: "20px", fontSize: "0.75rem", display: "flex", alignItems: "center", justifyContent: "center" }}>
          ✓
        </span>
      )}
      <p style={{ margin: "0 0 0.5rem 0", fontSize: "0.875rem", color: isSelected(val) ? "var(--primary)" : "var(--secondary-foreground)", fontWeight: isSelected(val) ? "bold" : "normal" }}>{label}</p>
      <p style={{ margin: 0, fontWeight: "bold", fontSize: "1.25rem", color: isSelected(val) ? "var(--primary)" : "inherit" }}>${price}{val === "long" ? "/day" : ""}</p>
    </div>
  );

  return (
    <form onSubmit={handleBook} style={{ display: "flex", flexDirection: "column", gap: "1.5rem", width: "100%" }}>
      {isDynamic && (
        <div style={{ backgroundColor: "rgba(var(--primary-rgb), 0.1)", color: "var(--primary)", padding: "0.5rem 1rem", borderRadius: "var(--radius)", fontSize: "0.85rem", fontWeight: "bold", display: "flex", alignItems: "center", gap: "0.5rem" }}>
          <span>✨</span> Special rate applied for this date: {currentPricing.description || "Dynamic Pricing"}
        </div>
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(100px, 1fr))", gap: "1rem", marginBottom: "0.5rem" }}>
        {currentPricing.price3hr > 0 && <Tile val="3hr" label="3 Hours" price={currentPricing.price3hr} />}
        {currentPricing.price6hr > 0 && <Tile val="6hr" label="6 Hours" price={currentPricing.price6hr} />}
        {currentPricing.price12hr > 0 && <Tile val="12hr" label="12 Hours" price={currentPricing.price12hr} />}
        {currentPricing.price24hr > 0 && <Tile val="long" label="Long Stay" price={currentPricing.price24hr} />}
      </div>



      <style>{`
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .purpose-section {
          animation: slideDown 0.4s ease-out forwards;
        }
      `}</style>
      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" }}>
        <div style={{ flex: 1, minWidth: "150px", display: "none" }}> {/* Hidden dropdown, tiles used for selection */}
          <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 500 }}>
            {parseInt(duration) < 24 ? "Duration" : "Selection Mode"}
          </label>

          <select 
            className="input" 
            value={parseInt(duration) < 24 ? duration : "long"} 
            onChange={e => {
              if (e.target.value === "long") {
                setDuration("24hr");
                if(!checkOutDate) {
                  const d = new Date(checkInDate);
                  d.setDate(d.getDate() + 1);
                  setCheckOutDate(d.toISOString().split('T')[0]);
                }
              } else {
                setDuration(e.target.value);
              }
            }}
          >
            {pricing.price3hr > 0 && <option value="3hr">3 Hours (${pricing.price3hr})</option>}
            {pricing.price6hr > 0 && <option value="6hr">6 Hours (${pricing.price6hr})</option>}
            {pricing.price12hr > 0 && <option value="12hr">12 Hours (${pricing.price12hr})</option>}
            {pricing.price24hr > 0 && <option value="long">Long Stay (Daily) - ${pricing.price24hr}/day</option>}
          </select>
        </div>
        
        <div style={{ flex: 1, minWidth: "150px" }}>
          <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 500 }}>Check in</label>
          <input 
            type="date" 
            className="input" 
            required 
            value={checkInDate}
            onChange={e => setCheckInDate(e.target.value)}
          />
        </div>

        {parseInt(duration) >= 24 && (
          <div style={{ flex: 1, minWidth: "150px" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 500 }}>Check out</label>
            <input 
              type="date" 
              className="input" 
              required 
              value={checkOutDate}
              min={checkInDate}
              onChange={e => {
                setCheckOutDate(e.target.value);
                const start = new Date(checkInDate);
                const end = new Date(e.target.value);
                const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
                setDuration(`${Math.max(1, diffDays) * 24}hr`);
              }}
            />
          </div>
        )}

        {parseInt(duration) < 24 && (
          <div style={{ flex: 1, minWidth: "150px" }}>
            <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 500 }}>Time</label>
            <input 
              type="time" 
              className="input" 
              required 
              value={checkInTime}
              onChange={e => setCheckInTime(e.target.value)}
              list="booking-time-list"
              step="900"
            />
            <datalist id="booking-time-list">
              {TIME_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value} />
              ))}
            </datalist>
          </div>
        )}
      </div>

      <div style={{ padding: "1rem", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)", marginBottom: "1rem" }}>
        <p style={{ margin: 0, fontSize: "0.9rem", fontWeight: "bold", color: "var(--primary)" }}>
          {parseInt(duration) >= 24 
            ? `Summary: ${parseInt(duration)/24} Days Stay - Total: $${(parseInt(duration)/24) * pricing.price24hr}`
            : `Summary: ${duration} Stay - Total: $${duration === "3hr" ? pricing.price3hr : duration === "6hr" ? pricing.price6hr : pricing.price12hr}`
          }
        </p>
      </div>

      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "flex-end" }} className="purpose-section">
        <div style={{ flex: 1, minWidth: "200px" }}>
          <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 500 }}>Purpose of Stay</label>
          <select 
            className="input" 
            required 
            value={purposeId} 
            onChange={e => setPurposeId(e.target.value)}
            style={{ border: "1px solid var(--primary)", boxShadow: "0 0 0 1px rgba(var(--primary-rgb), 0.1)" }}
          >
            <option value="">Select Purpose...</option>
            {availablePurposes.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
        <div style={{ flex: 1, minWidth: "120px" }}>
          <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 500 }}>Adults</label>
          <input 
            type="number" 
            className="input" 
            min={1} 
            max={10}
            value={adults}
            onChange={e => setAdults(parseInt(e.target.value))}
          />
        </div>
        <div style={{ flex: 1, minWidth: "120px" }}>
          <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 500 }}>Children</label>
          <input 
            type="number" 
            className="input" 
            min={0} 
            max={10}
            value={children}
            onChange={e => setChildren(parseInt(e.target.value))}
          />
        </div>
        {isUserVerified === false && (
          <div style={{ 
            width: "100%", 
            padding: "0.75rem", 
            backgroundColor: "rgba(245, 158, 11, 0.1)", 
            border: "1px solid rgba(245, 158, 11, 0.3)", 
            borderRadius: "var(--radius)",
            fontSize: "0.85rem",
            color: "#b45309",
            display: "flex",
            alignItems: "center",
            gap: "0.5rem"
          }}>
            <span>⚠️</span> 
            <div>
              Your profile is <strong>Not Verified</strong>. 
              <a href="/profile" style={{ marginLeft: "0.5rem", color: "var(--primary)", fontWeight: "bold", textDecoration: "underline" }}>Verify Profile</a>
            </div>
          </div>
        )}

        {/* Address Verification Section */}
        {!loadingProfile && isUserVerified !== null && !userAddress.address && (
          <div className="address-section" style={{ 
            width: "100%", 
            padding: "1.5rem",
            backgroundColor: "rgba(var(--destructive-rgb), 0.05)",
            borderRadius: "24px",
            border: "1px dashed var(--destructive)",
            marginTop: "1rem",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: "0.75rem"
          }}>
            <span style={{ fontSize: "2rem" }}>📍</span>
            <div>
              <h3 style={{ marginBottom: "0.25rem", fontSize: "1.1rem", fontWeight: 700, color: "var(--destructive)" }}>Complete Your Profile</h3>
              <p style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>
                To book a room, you must have a valid address in your profile for regulatory requirements.
              </p>
            </div>
            <a 
              href="/profile" 
              className="btn btn-outline" 
              style={{ padding: "0.5rem 1.5rem", borderRadius: "12px", fontSize: "0.9rem", fontWeight: 700 }}
            >
              Update Profile Address
            </a>
          </div>
        )}

        {/* Document Sharing Section */}
        <div style={{ 
          width: "100%", 
          padding: "1.25rem", 
          backgroundColor: "rgba(var(--primary-rgb), 0.04)", 
          borderRadius: "20px",
          border: "1px solid var(--border)",
          display: "flex",
          flexDirection: "column",
          gap: "0.75rem"
        }}>
          <label style={{ fontSize: "0.9rem", fontWeight: "700", display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer" }}>
            <input 
              type="checkbox" 
              checked={shareDocument}
              onChange={e => setShareDocument(e.target.checked)}
              disabled={userDocuments.length === 0}
              style={{ width: "20px", height: "20px", accentColor: "var(--primary)" }}
            />
            Share my ID/Verification document with the vendor
          </label>
          
          {userDocuments.length > 0 ? (
            <p style={{ fontSize: "0.8rem", color: "var(--secondary-foreground)", margin: 0, paddingLeft: "2.25rem" }}>
              Selected: <strong>{userDocuments[0].documentType}</strong> (Uploaded on {new Date(userDocuments[0].uploadedAt).toLocaleDateString()})
            </p>
          ) : (
            <div style={{ paddingLeft: "2.25rem" }}>
              <p style={{ fontSize: "0.8rem", color: "#b45309", margin: "0 0 0.5rem 0" }}>
                ⚠️ No verification documents found in your profile.
              </p>
              <a href="/profile" style={{ fontSize: "0.85rem", color: "var(--primary)", fontWeight: "bold", textDecoration: "underline" }}>
                Upload ID to your profile first
              </a>
            </div>
          )}
        </div>

        <div style={{ flex: 1, display: "flex", alignItems: "flex-end" }}>
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: "100%", height: "3.5rem", borderRadius: "18px", fontWeight: 700, fontSize: "1.1rem" }} 
            disabled={status === "loading" || (!loadingProfile && isUserVerified !== null && !userAddress.address)}
          >
            {status === "loading" ? "Processing..." : "Book Now"}
          </button>
        </div>
      </div>
      <LoginPromptModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
        />
      <BookingConflictModal 
        isOpen={showConflictModal}
        onClose={() => setShowConflictModal(false)}
        onSelectTime={handleSelectTime}
        message={conflictData.message}
        suggestions={conflictData.suggestions}
      />
    </form>
  )

}
