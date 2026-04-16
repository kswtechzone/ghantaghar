import React from "react";

export default function VendorReviewsTab({ reviews }: { reviews: any[] }) {
  return (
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
  );
}
