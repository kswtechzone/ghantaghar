"use client";

import { useState, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense } from "react"
import { validatePassword } from "@/lib/validation";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") || "USER";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneCode, setPhoneCode] = useState("+977");
  const [role, setRole] = useState(initialRole);
  const [error, setError] = useState("");
  const [showPasswordRules, setShowPasswordRules] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Real-time password validation
  const passwordValidation = useMemo(() => validatePassword(password), [password]);

  const passwordsMatch = password === confirmPassword;
  const canSubmit = passwordValidation.isValid && confirmPassword.length > 0 && passwordsMatch && phone.trim().length > 0 && phoneCode.length > 0;

  const passwordRules = [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "One uppercase letter (A-Z)", met: /[A-Z]/.test(password) },
    { label: "One lowercase letter (a-z)", met: /[a-z]/.test(password) },
    { label: "One number (0-9)", met: /[0-9]/.test(password) },
    { label: "One symbol (!@#$%^&* etc)", met: /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?`~]/.test(password) },
  ];

  const strengthColor = passwordValidation.strength === "strong"
    ? "var(--success)"
    : passwordValidation.strength === "fair"
    ? "#f59e0b"
    : "var(--destructive)";

  const strengthLabel = passwordValidation.strength === "strong"
    ? "Strong"
    : passwordValidation.strength === "fair"
    ? "Fair"
    : "Weak";

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Client-side validation before hitting API
    if (!passwordValidation.isValid) {
      setError("Password does not meet the required criteria.");
      return;
    }

    if (!passwordsMatch) {
      setError("Passwords do not match.");
      return;
    }

      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
            name, email, password, phone, phoneCode, role
          }),
        });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Registration failed");
      }

      const { user } = await res.json();
      // Force a hard navigation so the Root Layout Server Component securely picks up the new auth cookie
      if (user.role === "ADMIN" || user.role === "SUPER_ADMIN") window.location.href = "/admin/dashboard";
      else if (user.role === "VENDOR") window.location.href = "/dashboard/vendor";
      else window.location.href = "/dashboard/user";
      
    } catch (err: any) {
      setError(err.message);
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

            <div style={{ gridColumn: "span 2", marginTop: "1rem" }}>
              <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: "0 0 0.5rem 0", color: "var(--primary)" }}>Security</h3>
              <div style={{ borderTop: "1px solid var(--border)", marginBottom: "0.5rem" }}></div>
            </div>

            <div style={{ gridColumn: "span 2" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Password</label>
              <div style={{ position: "relative" }}>
                <input 
                  type={showPassword ? "text" : "password"}
                  className="input" 
                  required 
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  onFocus={() => setShowPasswordRules(true)}
                  maxLength={128}
                  autoComplete="new-password"
                  style={{ paddingRight: "2.75rem" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "0.75rem",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    fontSize: "1.1rem",
                    padding: "0.25rem",
                    display: "flex",
                    alignItems: "center"
                  }}
                >
                  {showPassword ? "🙈" : "👁️"}
                </button>
              </div>

              {password.length > 0 && (
                <div style={{ marginTop: "0.75rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                    <div style={{ flex: 1, height: "4px", borderRadius: "2px", backgroundColor: "var(--border)", overflow: "hidden" }}>
                      <div style={{
                        width: passwordValidation.strength === "strong" ? "100%" : passwordValidation.strength === "fair" ? "66%" : `${Math.min(passwordRules.filter(r => r.met).length / passwordRules.length * 100, 33)}%`,
                        height: "100%",
                        backgroundColor: strengthColor,
                        borderRadius: "2px",
                        transition: "width 0.3s ease"
                      }} />
                    </div>
                    <span style={{ fontSize: "0.7rem", fontWeight: "bold", color: strengthColor }}>{strengthLabel}</span>
                  </div>
                </div>
              )}
            </div>

            <div style={{ gridColumn: "span 2" }}>
              <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "600" }}>Confirm Password</label>
              <input 
                type={showPassword ? "text" : "password"}
                className="input" 
                required 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
                maxLength={128}
                autoComplete="new-password"
              />
              {confirmPassword.length > 0 && !passwordsMatch && (
                <p style={{ color: "var(--destructive)", fontSize: "0.8rem", marginTop: "0.4rem" }}>⚠️ Passwords do not match</p>
              )}
            </div>
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: "100%", marginTop: "1.5rem", padding: "1.125rem", fontSize: "1.1rem", fontWeight: 700, borderRadius: "1rem" }}
            disabled={!canSubmit}
          >
            Create My Account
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
