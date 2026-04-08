"use client";

import { useState } from "react";

export default function BookingForm({ roomId, pricing }: { roomId: string, pricing: any }) {
  const [duration, setDuration] = useState("3hr");
  const [startTime, setStartTime] = useState("");
  const [status, setStatus] = useState(""); // loading, success, error

  if (!pricing) return null;

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if(!startTime) return alert("Please select a start time");

    setStatus("loading");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomId, startTime, durationType: duration })
      });

      if (!res.ok) {
        throw new Error("Failed to book (Are you logged in as USER?)");
      }
      setStatus("success");
    } catch (err: any) {
      alert(err.message);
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

  return (
    <form onSubmit={handleBook} style={{ display: "flex", gap: "1rem", alignItems: "flex-end", flexWrap: "wrap" }}>
      <div style={{ flex: 1, minWidth: "150px" }}>
        <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 500 }}>Duration</label>
        <select className="input" value={duration} onChange={e => setDuration(e.target.value)}>
          <option value="3hr">3 Hours (${pricing.price3hr})</option>
          <option value="6hr">6 Hours (${pricing.price6hr})</option>
          <option value="12hr">12 Hours (${pricing.price12hr})</option>
          <option value="24hr">24 Hours (${pricing.price24hr})</option>
        </select>
      </div>
      
      <div style={{ flex: 1, minWidth: "200px" }}>
        <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: 500 }}>Check-in Date & Time</label>
        <input 
          type="datetime-local" 
          className="input" 
          required 
          value={startTime}
          onChange={e => setStartTime(e.target.value)}
        />
      </div>

      <button type="submit" className="btn btn-primary" style={{ whiteSpace: "nowrap" }} disabled={status === "loading"}>
        {status === "loading" ? "Processing..." : "Book Now"}
      </button>
    </form>
  )
}
