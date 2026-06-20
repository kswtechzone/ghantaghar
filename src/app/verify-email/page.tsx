"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

const RESEND_COOLDOWN = 90;

function VerifyEmailForm() {
  const searchParams = useSearchParams();
  const email = searchParams.get("email") || "";

  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(id);
  }, [cooldown]);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!code || code.length !== 6) {
      setError("Please enter the 6-digit verification code.");
      return;
    }

    try {
      const res = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }),
      });

      const body = await res.json();

      if (!res.ok) {
        throw new Error(body.error || "Verification failed");
      }

      const { user } = body;
      setSuccess(true);
      setTimeout(() => {
        if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") window.location.href = "/admin/dashboard";
        else if (user.role === "VENDOR") window.location.href = "/dashboard/vendor";
        else window.location.href = "/dashboard/user";
      }, 1500);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleResend = async () => {
    if (cooldown > 0) return;
    setResending(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, name: "", phone: "", phoneCode: "", role: "USER" }),
      });

      const body = await res.json();

      if (!res.ok && body.error !== "Email already exists") {
        throw new Error(body.error || "Failed to resend code");
      }

      setCooldown(RESEND_COOLDOWN);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "500px", padding: "4rem 1rem" }}>
      <div className="card animate-fade-in" style={{ borderRadius: "2rem", padding: "2.5rem", textAlign: "center" }}>
        {success ? (
          <>
            <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>✅</div>
            <h2 style={{ marginBottom: "1rem" }}>Email Verified!</h2>
            <p style={{ color: "var(--secondary-foreground)" }}>Redirecting to your dashboard...</p>
          </>
        ) : (
          <>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>✉️</div>
            <h2 style={{ marginBottom: "0.5rem" }}>Verify Your Email</h2>
            <p style={{ color: "var(--secondary-foreground)", marginBottom: "2rem" }}>
              We sent a 6-digit verification code to<br />
              <strong style={{ color: "var(--foreground)" }}>{email}</strong>
            </p>

            {error && (
              <div style={{ padding: "0.75rem", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)", marginBottom: "1.5rem" }}>
                {error}
              </div>
            )}

            <form onSubmit={handleVerify} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <input
                type="text"
                className="input"
                placeholder="Enter 6-digit code"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                maxLength={6}
                required
                style={{ textAlign: "center", fontSize: "1.5rem", letterSpacing: "8px", fontWeight: 700 }}
              />

              <button type="submit" className="btn btn-primary" style={{ padding: "1rem", fontSize: "1.1rem", fontWeight: 700 }} disabled={code.length !== 6}>
                Verify Email
              </button>
            </form>

            <p style={{ marginTop: "1.5rem", fontSize: "0.9rem", color: "var(--secondary-foreground)" }}>
              Didn&apos;t receive the code?{" "}
              {cooldown > 0 ? (
                <span style={{ color: "var(--secondary-foreground)", fontWeight: 600 }}>
                  Resend in {Math.floor(cooldown / 60)}:{String(cooldown % 60).padStart(2, "0")}
                </span>
              ) : (
                <button onClick={handleResend} disabled={resending} style={{ background: "none", border: "none", color: "var(--primary)", cursor: "pointer", fontWeight: 600, textDecoration: "underline" }}>
                  {resending ? "Resending..." : "Resend"}
                </button>
              )}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <VerifyEmailForm />
    </Suspense>
  );
}
