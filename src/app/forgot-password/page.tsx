"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");

      setMessage("If an account exists with this email, a temporary password has been sent.");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "400px", padding: "4rem 1rem" }}>
      <div className="card animate-fade-in">
        <h2 style={{ textAlign: "center", marginBottom: "1rem" }}>Forgot Password</h2>
        <p style={{ textAlign: "center", color: "var(--secondary-foreground)", marginBottom: "2rem", fontSize: "0.9rem" }}>
          Enter your email and we'll send you a temporary password to access your account.
        </p>

        {error && (
          <div style={{ padding: "1rem", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)", marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        {message && (
          <div style={{ padding: "1rem", backgroundColor: "#22c55e", color: "white", borderRadius: "var(--radius)", marginBottom: "1rem" }}>
            {message}
          </div>
        )}

        {!message && (
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>Email Address</label>
              <input 
                type="email" 
                className="input" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="u@example.com"
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary" 
              style={{ width: "100%", marginTop: "1rem" }}
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Password"}
            </button>
          </form>
        )}

        <div style={{ textAlign: "center", marginTop: "2rem" }}>
          <Link href="/login" style={{ color: "var(--primary)", fontWeight: "500" }}>
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
