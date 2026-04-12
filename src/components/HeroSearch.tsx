"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
 
const TIME_OPTIONS = Array.from({ length: 96 }, (_, i) => {
  const h = Math.floor(i / 4).toString().padStart(2, '0');
  const m = ((i % 4) * 15).toString().padStart(2, '0');
  const hour = parseInt(h);
  const ampm = hour >= 12 ? 'PM' : 'AM';
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return { value: `${h}:${m}`, label: `${displayHour}:${m} ${ampm}` };
});

export default function HeroSearch() {
  const router = useRouter();
  const [stayType, setStayType] = useState<"short" | "long">("short");
  const [location, setLocation] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [checkInTime, setCheckInTime] = useState("12:00");
  const [checkOut, setCheckOut] = useState(""); // New field for long stay
  const [duration, setDuration] = useState("3hr");
  const [purposeId, setPurposeId] = useState("");
  const [allPurposes, setAllPurposes] = useState<any[]>([]);

  useEffect(() => {
    // 1. Fetch Purposes
    fetch("/api/stay-purposes")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) setAllPurposes(data);
      });

    // 2. Load stored search data
    const saved = localStorage.getItem("last_search_params");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.location) setLocation(parsed.location);
        // We skip setting stayType from saved data to ensure "Short Stay" is default on startup
        if (parsed.checkin) setCheckIn(parsed.checkin);
        if (parsed.checkinTime) setCheckInTime(parsed.checkinTime);
        if (parsed.duration) setDuration(parsed.duration);
        if (parsed.purposeId) setPurposeId(parsed.purposeId);
      } catch (e) { console.error("Error loading saved search", e); }
    }
  }, []);

  // Save to localStorage whenever relevant state changes
  useEffect(() => {
    localStorage.setItem("last_search_params", JSON.stringify({
      location,
      stayType,
      checkin: checkIn,
      checkinTime: checkInTime,
      duration,
      purposeId
    }));
  }, [location, stayType, checkIn, checkInTime, duration, purposeId]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    
    let finalDuration = duration;
    let finalTime = checkInTime;
    
    if (stayType === "long" && checkIn && checkOut) {
      finalTime = "12:00"; // Default to 12 PM for long stays
      const start = new Date(checkIn);
      const end = new Date(checkOut);
      const diffTime = end.getTime() - start.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      if (diffDays > 0) {
        finalDuration = `${diffDays * 24}hr`;
      } else {
        finalDuration = "24hr"; // Minimum 1 day
      }
    }

    const queryOptions: any = {
      location,
      stayType,
      checkin: checkIn,
      checkinTime: finalTime,
      duration: finalDuration,
      purposeId
    };
    if (stayType === "long" && checkOut) {
      queryOptions.checkout = checkOut;
    }

    const query = new URLSearchParams(queryOptions);
    router.push(`/search?${query.toString()}`);
  };

  return (
    <div style={{
      maxWidth: "900px",
      margin: "0 auto",
      marginTop: "2rem",
      position: "relative",
      zIndex: 10
    }}>
      {/* Tabs */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: "-1px" }}>
        <button 
          type="button"
          onClick={() => setStayType("short")}
          className="hero-form-tab"
          style={{
            zIndex: stayType === "short" ? 2 : 1,
            background: stayType === "short" ? "var(--card)" : "rgba(30, 41, 59, 0.8)",
            color: stayType === "short" ? "var(--primary)" : "white",
            border: stayType === "short" ? "1px solid var(--border)" : "1px solid transparent",
            borderBottom: stayType === "short" ? "none" : "1px solid var(--border)",
            borderRadius: "12px 0 0 0",
          }}
        >
          ⏱️ Short Stay
        </button>
        <button 
          type="button"
          onClick={() => {
            setStayType("long");
            setDuration("24hr");
          }}
          className="hero-form-tab"
          style={{
            zIndex: stayType === "long" ? 2 : 1,
            background: stayType === "long" ? "var(--card)" : "rgba(30, 41, 59, 0.8)",
            color: stayType === "long" ? "var(--primary)" : "white",
            border: stayType === "long" ? "1px solid var(--border)" : "1px solid transparent",
            borderBottom: stayType === "long" ? "none" : "1px solid var(--border)",
            borderRadius: "0 12px 0 0",
          }}
        >
          🏨 Long Stay
        </button>
      </div>

      {/* Form Body */}
      <div className="card" style={{ 
        borderTopLeftRadius: stayType === "short" ? 0 : "var(--radius)",
        borderTopRightRadius: stayType === "long" ? 0 : "var(--radius)",
        padding: "2rem",
        boxShadow: "0 20px 40px rgba(0,0,0,0.2)"
      }}>


        <form onSubmit={handleSearch} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          
          {/* Location Input */}
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem", zIndex: 2 }}>🔍</span>
            <input 
              type="text" 
              className="input hero-form-input" 
              placeholder="e.g. Biratnagar, puspalal Chowk" 
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>

          {/* Purpose Selection */}
          <div style={{ position: "relative", display: "flex", flexDirection: "column" }}>
            <label className="hero-form-label">Purpose of Stay</label>
            <div style={{ position: "relative" }}>
              <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem", zIndex: 2 }}>🎯</span>
              <select 
                className="input hero-form-input hero-form-input-stacked" 
                value={purposeId}
                onChange={e => setPurposeId(e.target.value)}
                required
              >
                <option value="">Select Purpose (e.g. Couple Stay)</option>
                {allPurposes.map((p: any) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            {/* Check-In */}
            <div style={{ position: "relative", display: "flex", flexDirection: "column" }}>
              <label className="hero-form-label">Check in</label>
              <div style={{ position: "relative" }}>
                <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem", zIndex: 2 }}>📅</span>
                <input 
                  type="date" 
                  className="input hero-form-input hero-form-input-stacked" 
                  value={checkIn}
                  onChange={e => setCheckIn(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Check-In Time Selection (Only for Short Stay) */}
            {stayType === "short" && (
              <div style={{ position: "relative", display: "flex", flexDirection: "column" }}>
                <label className="hero-form-label">Start Time</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem", zIndex: 2 }}>🕒</span>
                  <input 
                    type="time" 
                    className="input hero-form-input hero-form-input-stacked" 
                    value={checkInTime}
                    onChange={e => setCheckInTime(e.target.value)}
                    list="hero-time-list"
                    step="900"
                    required
                  />
                  <datalist id="hero-time-list">
                    {TIME_OPTIONS.map(opt => (
                      <option key={opt.value} value={opt.value} />
                    ))}
                  </datalist>
                </div>
              </div>
            )}

            {/* Duration or Check-out */}
            {stayType === "short" ? (
              <div style={{ position: "relative", display: "flex", flexDirection: "column" }}>
                <label className="hero-form-label">Duration</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem", zIndex: 2 }}>⏱️</span>
                  <select 
                    className="input hero-form-input hero-form-input-stacked" 
                    style={{ appearance: "none" }}
                    value={duration}
                    onChange={e => setDuration(e.target.value)}
                  >
                    <option value="3hr">3 Hours</option>
                    <option value="6hr">6 Hours</option>
                    <option value="12hr">12 Hours</option>
                  </select>
                  <span style={{ position: "absolute", right: "1rem", top: "50%", transform: "translateY(-50%)", pointerEvents: "none", zIndex: 2 }}>▼</span>
                </div>
              </div>
            ) : (
              <div style={{ position: "relative", display: "flex", flexDirection: "column" }}>
                <label className="hero-form-label">Check out</label>
                <div style={{ position: "relative" }}>
                  <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem", zIndex: 2 }}>📅</span>
                  <input 
                    type="date" 
                    className="input hero-form-input hero-form-input-stacked" 
                    value={checkOut}
                    onChange={e => setCheckOut(e.target.value)}
                    required={stayType === "long"}
                    min={checkIn}
                  />
                </div>
              </div>
            )}

          </div>

          {/* Search Button */}
          <div style={{ display: "flex", justifyContent: "center", marginTop: "1rem" }}>
            <button type="submit" className="btn btn-primary hero-form-btn">
              Search Hotels
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
