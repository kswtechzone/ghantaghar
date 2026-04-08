"use client";

import { useState, useEffect } from "react";

export default function FavoriteButton({ 
  hotelId, 
  size = "1.5rem" 
}: { 
  hotelId: string,
  size?: string
}) {
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/user/favorites")
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setIsFavorite(data.includes(hotelId));
        }
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, [hotelId]);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Optimistic UI update
    const previousState = isFavorite;
    setIsFavorite(!previousState);

    try {
      if (previousState) {
        // Was favorite, now removing
        const res = await fetch(`/api/user/favorites?hotelId=${hotelId}`, { method: "DELETE" });
        if (!res.ok) throw new Error("Failed to remove");
      } else {
        // Was not favorite, now adding
        const res = await fetch("/api/user/favorites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ hotelId })
        });
        if (!res.ok) throw new Error("Failed to add");
      }
    } catch(err) {
      console.error(err);
      // Revert on failure
      setIsFavorite(previousState);
    }
  };

  if (loading) return <span style={{ width: size, height: size, display: "inline-block" }} />;

  return (
    <button 
      onClick={toggleFavorite}
      style={{
        background: "var(--card)",
        border: "1px solid var(--border)",
        boxShadow: "var(--shadow-sm)",
        borderRadius: "50%",
        width: "3rem",
        height: "3rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        fontSize: size,
        color: isFavorite ? "#ef4444" : "#9ca3af",
        transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.1)";
        e.currentTarget.style.boxShadow = "var(--shadow-md)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        e.currentTarget.style.boxShadow = "var(--shadow-sm)";
      }}
      title={isFavorite ? "Remove from Saved Hotels" : "Save this Hotel"}
    >
      {isFavorite ? "❤️" : "🤍"}
    </button>
  );
}
