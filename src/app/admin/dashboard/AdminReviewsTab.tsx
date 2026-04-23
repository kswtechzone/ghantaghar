import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import ConfirmationModal from "@/components/ConfirmationModal";

export default function AdminReviewsTab() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<any>(null);
  const [editRating, setEditRating] = useState<number>(5);
  const [editComment, setEditComment] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({ isOpen: false, title: "", message: "", onConfirm: () => {} });

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/reviews");
      if (!res.ok) throw new Error("Failed to fetch reviews");
      const data = await res.json();
      setReviews(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, []);

  const openEditModal = (review: any) => {
    setEditingReview(review);
    setEditRating(review.rating);
    setEditComment(review.comment || "");
    setIsEditModalOpen(true);
  };

  const handleSaveEdit = async () => {
    if (!editingReview) return;
    setSavingEdit(true);
    try {
      const res = await fetch("/api/admin/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingReview.id,
          rating: editRating,
          comment: editComment
        })
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Failed to update");
      }

      setIsEditModalOpen(false);
      setEditingReview(null);
      fetchReviews();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = (id: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "Delete Review",
      message: "Are you sure you want to permanently delete this user's review?",
      onConfirm: async () => {
        try {
          const res = await fetch(`/api/admin/reviews?id=${id}`, { method: "DELETE" });
          if (!res.ok) {
            const body = await res.json();
            throw new Error(body.error || "Failed to delete");
          }
          fetchReviews();
        } catch (err: any) {
          alert(err.message);
        }
      }
    });
  };

  if (loading) return <div style={{ padding: "2rem", textAlign: "center" }}>Loading Reviews...</div>;
  if (error) return <div style={{ padding: "2rem", color: "red" }}>Error: {error}</div>;

  return (
    <>
      <ConfirmationModal
        isOpen={confirmConfig.isOpen}
        onClose={() => setConfirmConfig({ ...confirmConfig, isOpen: false })}
        onConfirm={confirmConfig.onConfirm}
        title={confirmConfig.title}
        message={confirmConfig.message}
        confirmText="Delete"
        isDestructive={true}
      />

      {isEditModalOpen && typeof document !== "undefined" && createPortal(
        <div 
          onClick={() => setIsEditModalOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(0,0,0,0.5)",
            backdropFilter: "blur(8px)",
            zIndex: 100000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
            boxSizing: "border-box",
          }}
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="card animate-fade-in" 
            style={{
              width: "100%",
              maxWidth: "500px",
              padding: "2rem",
              borderRadius: "2rem",
              boxShadow: "0 25px 50px -12px rgba(0,0,0,0.5)",
              border: "1px solid var(--border)",
              maxHeight: "calc(100vh - 2rem)",
              overflowY: "auto",
              boxSizing: "border-box",
            }}
          >
            <h3 style={{ marginBottom: "1.5rem" }}>Edit Review</h3>
            
            <div style={{ marginBottom: "1rem" }}>
              <label className="label">Rating (1-5)</label>
              <input 
                type="number" 
                min="1" 
                max="5" 
                className="input" 
                value={editRating} 
                onChange={(e) => setEditRating(Number(e.target.value))} 
              />
            </div>
            
            <div style={{ marginBottom: "1.5rem" }}>
              <label className="label">Comment</label>
              <textarea 
                className="input" 
                rows={4} 
                value={editComment} 
                onChange={(e) => setEditComment(e.target.value)} 
                style={{ resize: "vertical" }}
              />
            </div>
            
            <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end" }}>
              <button 
                type="button" 
                onClick={() => setIsEditModalOpen(false)} 
                className="btn btn-outline"
                disabled={savingEdit}
              >
                Cancel
              </button>
              <button 
                type="button" 
                onClick={handleSaveEdit} 
                className="btn btn-primary"
                disabled={savingEdit}
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" }}>
          <h2 style={{ fontSize: "1.5rem", margin: 0 }}>User Reviews</h2>
          <span style={{ color: "var(--secondary-foreground)" }}>Total: {reviews.length}</span>
        </div>

        {reviews.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", backgroundColor: "var(--secondary)", borderRadius: "var(--radius)" }}>
            <span style={{ fontSize: "2rem", display: "block", marginBottom: "1rem" }}>⭐</span>
            <p>No reviews have been submitted yet.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "800px" }}>
              <thead>
                <tr style={{ borderBottom: "2px solid var(--border)", textAlign: "left" }}>
                  <th style={{ padding: "1rem", color: "var(--secondary-foreground)" }}>User</th>
                  <th style={{ padding: "1rem", color: "var(--secondary-foreground)" }}>Hotel/Room</th>
                  <th style={{ padding: "1rem", color: "var(--secondary-foreground)" }}>Rating</th>
                  <th style={{ padding: "1rem", color: "var(--secondary-foreground)" }}>Comment</th>
                  <th style={{ padding: "1rem", color: "var(--secondary-foreground)", width: "150px" }}>Date</th>
                  <th style={{ padding: "1rem", color: "var(--secondary-foreground)", width: "120px" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reviews.map((r) => (
                  <tr key={r.id} style={{ borderBottom: "1px solid var(--border)", transition: "background 0.2s" }} className="hoverable-row">
                    <td style={{ padding: "1rem" }}>
                      <strong>{r.user?.name || "Unknown"}</strong>
                      <div style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>{r.user?.email}</div>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <div style={{ fontWeight: 500 }}>{r.hotel?.name || "Unknown Hotel"}</div>
                      {r.room && <div style={{ fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>{r.room.title}</div>}
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <div style={{ display: "flex", gap: "0.2rem", color: "#f59e0b" }}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <span key={i}>{i < r.rating ? "★" : "☆"}</span>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <div style={{ 
                        maxWidth: "250px", 
                        maxHeight: "60px",
                        overflow: "hidden", 
                        textOverflow: "ellipsis", 
                        display: "-webkit-box", 
                        WebkitLineClamp: 2, 
                        WebkitBoxOrient: "vertical",
                        fontSize: "0.875rem"
                      }}>
                        {r.comment || <span style={{ color: "var(--secondary-foreground)", fontStyle: "italic" }}>No comment</span>}
                      </div>
                    </td>
                    <td style={{ padding: "1rem", fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "1rem" }}>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        <button 
                          onClick={() => openEditModal(r)}
                          className="btn btn-outline" 
                          style={{ padding: "0.4rem 0.6rem", fontSize: "0.8rem" }}
                          title="Edit Review"
                        >
                          ✏️
                        </button>
                        <button 
                          onClick={() => handleDelete(r.id)}
                          className="btn btn-outline" 
                          style={{ padding: "0.4rem 0.6rem", fontSize: "0.8rem", color: "var(--destructive)", borderColor: "var(--destructive)" }}
                          title="Delete Review"
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
