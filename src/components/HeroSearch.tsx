"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function HeroSearch() {
  const router = useRouter();
  const [stayType, setStayType] = useState<"short" | "long">("short");
  const [location, setLocation] = useState("");
  const [checkIn, setCheckIn] = useState("");
  const [duration, setDuration] = useState("3hr");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = new URLSearchParams({
      location,
      stayType,
      duration: stayType === "long" ? "24hr" : duration
    });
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
          style={{
            zIndex: stayType === "short" ? 2 : 1,
            padding: "1rem 3rem",
            fontSize: "1.1rem",
            fontWeight: "bold",
            background: stayType === "short" ? "var(--card)" : "rgba(30, 41, 59, 0.8)",
            color: stayType === "short" ? "var(--primary)" : "white",
            border: stayType === "short" ? "1px solid var(--border)" : "1px solid transparent",
            borderBottom: stayType === "short" ? "none" : "1px solid var(--border)",
            borderRadius: "12px 0 0 0",
            cursor: "pointer",
            transition: "all 0.2s"
          }}
        >
          ⏱️ Short Stay
        </button>
        <button 
          type="button"
          onClick={() => setStayType("long")}
          style={{
            zIndex: stayType === "long" ? 2 : 1,
            padding: "1rem 3rem",
            fontSize: "1.1rem",
            fontWeight: "bold",
            background: stayType === "long" ? "var(--card)" : "rgba(30, 41, 59, 0.8)",
            color: stayType === "long" ? "var(--primary)" : "white",
            border: stayType === "long" ? "1px solid var(--border)" : "1px solid transparent",
            borderBottom: stayType === "long" ? "none" : "1px solid var(--border)",
            borderRadius: "0 12px 0 0",
            cursor: "pointer",
            transition: "all 0.2s"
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
            <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem" }}>🔍</span>
            <input 
              type="text" 
              className="input" 
              placeholder="e.g. Biratnagar, puspalal Chowk" 
              style={{ paddingLeft: "3rem", fontSize: "1.1rem", height: "3.5rem" }}
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "1rem" }}>
            {/* Check-In */}
            <div style={{ position: "relative" }}>
              <label style={{ position: "absolute", top: "0.25rem", left: "3rem", fontSize: "0.75rem", fontWeight: "bold", color: "var(--primary)" }}>Check in</label>
              <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem" }}>📅</span>
              <input 
                type="date" 
                className="input" 
                style={{ paddingTop: "1.5rem", paddingLeft: "3rem", height: "4rem", fontSize: "1rem" }}
                value={checkIn}
                onChange={e => setCheckIn(e.target.value)}
                required
              />
            </div>

            {/* Duration (Only for short stay) */}
            {stayType === "short" ? (
              <div style={{ position: "relative" }}>
                <label style={{ position: "absolute", top: "0.25rem", left: "3rem", fontSize: "0.75rem", fontWeight: "bold", color: "var(--primary)" }}>Time</label>
                <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem" }}>🕒</span>
                <select 
                  className="input" 
                  style={{ paddingTop: "1.5rem", paddingLeft: "3rem", height: "4rem", fontSize: "1rem", appearance: "none" }}
                  value={duration}
                  onChange={e => setDuration(e.target.value)}
                >
                  <option value="3hr">1-3 hrs</option>
                  <option value="6hr">4-6 hrs</option>
                  <option value="12hr">7-12 hrs</option>
                </select>
                <span style={{ position: "absolute", right: "1rem", top: "50%", transform: "translateY(-50%)" }}>▼</span>
              </div>
            ) : (
              <div style={{ position: "relative" }}>
                <label style={{ position: "absolute", top: "0.25rem", left: "3rem", fontSize: "0.75rem", fontWeight: "bold", color: "var(--primary)" }}>Duration</label>
                <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem" }}>🌙</span>
                <input 
                  type="text" 
                  className="input" 
                  style={{ paddingTop: "1.5rem", paddingLeft: "3rem", height: "4rem", fontSize: "1rem" }}
                  value="1 Full Day (24 hrs)"
                  readOnly
                  disabled
                />
              </div>
            )}

            {/* Guests */}
            <div style={{ position: "relative" }}>
              <label style={{ position: "absolute", top: "0.25rem", left: "3rem", fontSize: "0.75rem", fontWeight: "bold", color: "var(--primary)" }}>Guests</label>
              <span style={{ position: "absolute", left: "1rem", top: "50%", transform: "translateY(-50%)", fontSize: "1.2rem" }}>👥</span>
              <input 
                type="text" 
                className="input" 
                style={{ paddingTop: "1.5rem", paddingLeft: "3rem", height: "4rem", fontSize: "1rem" }}
                defaultValue="2 adults, 1 room"
                readOnly 
              />
            </div>
          </div>

          {/* Search Button */}
          <div style={{ display: "flex", justifyContent: "center", marginTop: "1rem" }}>
            <button type="submit" className="btn btn-primary" style={{ padding: "1rem 4rem", fontSize: "1.25rem", borderRadius: "100px", textTransform: "uppercase", letterSpacing: "1px" }}>
              Search Hotels
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
