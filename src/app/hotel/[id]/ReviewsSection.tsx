"use client";

import { useState } from "react";
import LoginPromptModal from "@/components/LoginPromptModal";

export default function ReviewsSection({ hotelId, initialReviews }: { hotelId: string, initialReviews: any[] }) {
  const [reviews, setReviews] = useState<any[]>(initialReviews);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/user/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ hotelId, rating, comment })
      });
      
      if (res.ok) {
        const newReview = await res.json();
        // Insert new review at the top
        setReviews([newReview, ...reviews]);
        setComment("");
        setRating(5);
        alert("Review submitted!");
      } else if (res.status === 401) {
        setShowLoginModal(true);
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.error || "Failed to submit review");
      }
    } catch(err) {
      console.error(err);
      alert("Network error");
    }
    
    setLoading(false);
  };

  return (
    <div style={{ marginTop: "4rem" }}>
      <h2 style={{ marginBottom: "2rem" }}>Guest Reviews</h2>
      
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: "2rem" }}>
        
        {/* Reviews List */}
        <div>
          {reviews.length === 0 ? (
            <p>No reviews yet. Be the first to review!</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              {reviews.map(rev => (
                <div key={rev.id} style={{ padding: "1.5rem", border: "1px solid var(--border)", borderRadius: "var(--radius)", backgroundColor: "var(--secondary)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    <div style={{ color: "#FBBF24", fontSize: "1.2rem", letterSpacing: "2px" }}>
                      {Array.from({ length: 5 }).map((_, i) => i < rev.rating ? "★" : "☆")}
                    </div>
                    <span style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p style={{ margin: 0, fontStyle: "italic", lineHeight: 1.5 }}>
                    "{rev.comment || "Great experience!"}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit Form */}
        <div>
          <div className="card">
            <h3 style={{ marginBottom: "1rem" }}>Leave a Review</h3>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Rating (1-5)</label>
                <input 
                  type="range" 
                  min="1" 
                  max="5" 
                  value={rating} 
                  onChange={e => setRating(Number(e.target.value))} 
                  style={{ width: "100%", accentColor: "var(--primary)" }} 
                />
                <div style={{ textAlign: "center", fontSize: "1.5rem", color: "#FBBF24", marginTop: "0.5rem" }}>
                  {Array.from({ length: 5 }).map((_, i) => i < rating ? "★" : "☆")}
                </div>
              </div>
              
              <div>
                <label style={{ display: "block", marginBottom: "0.5rem", fontSize: "0.875rem", fontWeight: "bold" }}>Your Comment</label>
                <textarea 
                  className="input" 
                  rows={4} 
                  value={comment} 
                  onChange={e => setComment(e.target.value)} 
                  placeholder="Tell us about your stay..."
                />
              </div>

              <button type="submit" disabled={loading} className="btn btn-primary">
                {loading ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>

      </div>
      <LoginPromptModal 
        isOpen={showLoginModal} 
        onClose={() => setShowLoginModal(false)} 
      />
    </div>
  );
}
