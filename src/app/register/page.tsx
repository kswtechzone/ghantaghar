"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react"

function RegisterForm() {
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") || "USER";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCode, setPhoneCode] = useState("+977");
  const [role, setRole] = useState(initialRole);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const canSubmit = name.trim().length > 0 && phone.trim().length > 0 && phoneCode.length > 0;

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, phone, phoneCode, role }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Registration failed");
      }

      setLoading(true);
      await new Promise((r) => setTimeout(r, 2000));
      const emailParam = encodeURIComponent(email);
      window.location.href = `/verify-email?email=${emailParam}`;
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "600px", padding: "4rem 1rem" }}>
      <div className="card animate-fade-in" style={{ borderRadius: "2rem", padding: "2.5rem" }}>
        <h2 style={{ textAlign: "center", marginBottom: "2.5rem", fontSize: "2rem", fontWeight: 800 }}>Create an Account</h2>
        
        {error && (
          <div style={{ padding: "1rem", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)", marginBottom: "1.5rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={{ marginBottom: "0.5rem" }}>
            <label style={{ display: "block", marginBottom: "0.75rem", fontWeight: "700", fontSize: "0.95rem" }}>I want to...</label>
            <div style={{ display: "flex", gap: "1rem" }}>
              <button
                type="button"
                onClick={() => setRole("USER")}
                style={{
                  flex: 1,
                  padding: "1.25rem",
                  borderRadius: "1.25rem",
                  border: role === "USER" ? "2px solid var(--primary)" : "1px solid var(--border)",
                  background: role === "USER" ? "rgba(var(--primary-rgb), 0.05)" : "var(--background)",
                  color: "var(--foreground)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.5rem",
                  transition: "all 0.3s ease",
                  boxShadow: role === "USER" ? "0 10px 20px rgba(var(--primary-rgb), 0.15)" : "none"
                }}
              >
                <span style={{ fontSize: "2rem" }}>🏩</span>
                <span style={{ fontWeight: role === "USER" ? "700" : "600" }}>Book Rooms</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("VENDOR")}
                style={{
                  flex: 1,
                  padding: "1.25rem",
                  borderRadius: "1.25rem",
                  border: role === "VENDOR" ? "2px solid var(--primary)" : "1px solid var(--border)",
                  background: role === "VENDOR" ? "rgba(var(--primary-rgb), 0.05)" : "var(--background)",
                  color: "var(--foreground)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.5rem",
                  transition: "all 0.3s ease",
                  boxShadow: role === "VENDOR" ? "0 10px 20px rgba(var(--primary-rgb), 0.15)" : "none"
                }}
              >
                <span style={{ fontSize: "2rem" }}>🏢</span>
                <span style={{ fontWeight: role === "VENDOR" ? "700" : "600" }}>List Hotels</span>
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
            <div style={{ gridColumn: "span 2" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Full Name</label>
              <input type="text" className="input" required value={name} onChange={(e) => setName(e.target.value)} maxLength={100} placeholder="Enter your full name" />
            </div>
            
            <div style={{ gridColumn: "span 2" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Email Address</label>
              <input type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} placeholder="example@mail.com" />
            </div>

            <div style={{ gridColumn: "span 2" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Phone Number</label>
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <select 
                  className="input" 
                  value={phoneCode} 
                  onChange={(e) => setPhoneCode(e.target.value)}
                  style={{ width: "120px", flexShrink: 0 }}
                >
                  <option value="+977">🇳🇵 +977</option>
                  <option value="+91">🇮🇳 +91</option>
                  <option value="+1">🇺🇸 +1</option>
                  <option value="+44">🇬🇧 +44</option>
                </select>
                <input 
                  type="text" 
                  className="input" 
                  required 
                  placeholder="98XXXXXXXX"
                  value={phone} 
                  onChange={(e) => setPhone(e.target.value)} 
                  maxLength={20} 
                />
              </div>
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: "100%", marginTop: "1rem", padding: "1.125rem", fontSize: "1.1rem", fontWeight: 700, borderRadius: "1rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem" }}
            disabled={!canSubmit || loading}
          >
            {loading ? (
              <>
                <span style={{ display: "inline-block", width: "1.1rem", height: "1.1rem", border: "2px solid currentColor", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.6s linear infinite" }} />
                Sending code...
              </>
            ) : "Create My Account"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "2rem", color: "var(--secondary-foreground)" }}>
          Already have an account? <Link href="/login" style={{ color: "var(--primary)" }}>Sign In</Link>
        </p>
      </div>
    </div>
  );
}

export default function Register() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <RegisterForm />
    </Suspense>
  )
}
