"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [step, setStep] = useState<"email" | "otp">("email");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const codeInputRef = useRef<HTMLInputElement>(null);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Failed to send code");
      }

      setStep("otp");
      setTimeout(() => codeInputRef.current?.focus(), 100);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Verification failed");
      }

      const { user } = await res.json();
      if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") window.location.href = "/admin/dashboard";
      else if (user.role === "VENDOR") window.location.href = "/dashboard/vendor";
      else window.location.href = "/dashboard/user";
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Failed to resend code");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "400px", padding: "4rem 1rem" }}>
      <div className="card animate-fade-in">
        <h2 style={{ textAlign: "center", marginBottom: "2rem" }}>{step === "email" ? "Welcome Back" : "Check Your Email"}</h2>
        
        {error && (
          <div style={{ padding: "1rem", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)", marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        {step === "email" ? (
          <form onSubmit={handleSendCode} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>Email</label>
              <input 
                type="email" 
                className="input" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@mail.com"
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }} disabled={loading}>
              {loading ? "Sending code..." : "Send Login Code"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyCode} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <p style={{ color: "var(--secondary-foreground)", textAlign: "center", fontSize: "0.9rem" }}>
              We sent a 6-digit code to<br />
              <strong style={{ color: "var(--foreground)" }}>{email}</strong>
            </p>

            <div>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>Verification Code</label>
              <input 
                ref={codeInputRef}
                type="text"
                className="input"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
                placeholder="Enter 6-digit code"
                style={{ textAlign: "center", fontSize: "1.5rem", letterSpacing: "8px", fontWeight: 700 }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: "100%" }} disabled={loading || code.length !== 6}>
              {loading ? "Verifying..." : "Sign In"}
            </button>

            <p style={{ textAlign: "center", fontSize: "0.85rem", color: "var(--secondary-foreground)" }}>
              Didn&apos;t receive it?{" "}
              <button type="button" onClick={handleResend} disabled={loading} style={{ background: "none", border: "none", color: "var(--primary)", cursor: "pointer", fontWeight: 600, textDecoration: "underline" }}>
                Resend
              </button>
              {" · "}
              <button type="button" onClick={() => { setStep("email"); setCode(""); setError(""); }} style={{ background: "none", border: "none", color: "var(--primary)", cursor: "pointer", fontWeight: 600, textDecoration: "underline" }}>
                Change email
              </button>
            </p>
          </form>
        )}

        <p style={{ textAlign: "center", marginTop: "2rem", color: "var(--secondary-foreground)" }}>
          Don&apos;t have an account? <Link href="/register" style={{ color: "var(--primary)" }}>Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
