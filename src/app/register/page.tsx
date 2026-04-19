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
        body: JSON.stringify({ name, email, password, phone, phoneCode, role }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Registration failed");
      }

      const { user } = await res.json();
      // Force a hard navigation so the Root Layout Server Component securely picks up the new auth cookie
      if (user.role === "ADMIN") window.location.href = "/admin/dashboard";
      else if (user.role === "VENDOR") window.location.href = "/dashboard/vendor";
      else window.location.href = "/dashboard/user";
      
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="container" style={{ maxWidth: "450px", padding: "4rem 1rem" }}>
      <div className="card animate-fade-in">
        <h2 style={{ textAlign: "center", marginBottom: "2rem" }}>Create an Account</h2>
        
        {error && (
          <div style={{ padding: "1rem", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)", marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>I want to...</label>
            <div style={{ display: "flex", gap: "1rem" }}>
              <button
                type="button"
                onClick={() => setRole("USER")}
                style={{
                  flex: 1,
                  padding: "1rem",
                  borderRadius: "var(--radius)",
                  border: role === "USER" ? "2px solid var(--primary)" : "1px solid var(--border)",
                  background: role === "USER" ? "rgba(166, 118, 83, 0.05)" : "var(--background)",
                  color: "var(--foreground)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.5rem",
                  transition: "all 0.2s ease",
                  boxShadow: role === "USER" ? "0 4px 12px rgba(166, 118, 83, 0.15)" : "none"
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>🏨</span>
                <span style={{ fontWeight: role === "USER" ? "600" : "500" }}>Book Rooms</span>
              </button>
              <button
                type="button"
                onClick={() => setRole("VENDOR")}
                style={{
                  flex: 1,
                  padding: "1rem",
                  borderRadius: "var(--radius)",
                  border: role === "VENDOR" ? "2px solid var(--primary)" : "1px solid var(--border)",
                  background: role === "VENDOR" ? "rgba(166, 118, 83, 0.05)" : "var(--background)",
                  color: "var(--foreground)",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "0.5rem",
                  transition: "all 0.2s ease",
                  boxShadow: role === "VENDOR" ? "0 4px 12px rgba(166, 118, 83, 0.15)" : "none"
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>🏢</span>
                <span style={{ fontWeight: role === "VENDOR" ? "600" : "500" }}>List Hotels</span>
              </button>
            </div>
          </div>          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>Full Name</label>
            <input type="text" className="input" required value={name} onChange={(e) => setName(e.target.value)} maxLength={100} />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>Email</label>
            <input type="email" className="input" required value={email} onChange={(e) => setEmail(e.target.value)} maxLength={254} />
          </div>
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>Phone Number</label>
            <div className="input-group-fluid">
              <select 
                className="input" 
                value={phoneCode} 
                onChange={(e) => setPhoneCode(e.target.value)}
                style={{ width: "140px" }}
              >
                <option value="+977">🇳🇵 +977</option>
                <option value="+91">🇮🇳 +91</option>
                <option value="+1">🇺🇸 +1</option>
                <option value="+44">🇬🇧 +44</option>
                <option value="+61">🇦🇺 +61</option>
                <option value="+971">🇦🇪 +971</option>
                <option value="+974">🇶🇦 +974</option>
                <option value="+966">🇸🇦 +966</option>
                <option value="+60">🇲🇾 +60</option>
                <option value="+81">🇯🇵 +81</option>
                <option value="+82">🇰🇷 +82</option>
                <option value="+86">🇨🇳 +86</option>
                <option value="+65">🇸🇬 +65</option>
                <option value="+49">🇩🇪 +49</option>
                <option value="+33">🇫🇷 +33</option>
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
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>Password</label>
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
                  color: "var(--secondary-foreground)",
                  padding: "0.25rem",
                  display: "flex",
                  alignItems: "center"
                }}
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>

            {/* Password Strength Indicator */}
            {password.length > 0 && (
              <div style={{ marginTop: "0.75rem" }}>
                {/* Strength bar */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.5rem" }}>
                  <div style={{ 
                    flex: 1, 
                    height: "4px", 
                    borderRadius: "2px", 
                    backgroundColor: "var(--border)",
                    overflow: "hidden"
                  }}>
                    <div style={{
                      width: passwordValidation.strength === "strong" ? "100%" : passwordValidation.strength === "fair" ? "66%" : `${Math.min(passwordRules.filter(r => r.met).length / passwordRules.length * 100, 33)}%`,
                      height: "100%",
                      backgroundColor: strengthColor,
                      borderRadius: "2px",
                      transition: "width 0.3s ease, background-color 0.3s ease"
                    }} />
                  </div>
                  <span style={{ fontSize: "0.7rem", fontWeight: "bold", color: strengthColor, minWidth: "40px" }}>
                    {strengthLabel}
                  </span>
                </div>

                {/* Requirement checklist */}
                {showPasswordRules && (
                  <div style={{ 
                    display: "flex", 
                    flexDirection: "column", 
                    gap: "0.25rem",
                    padding: "0.75rem",
                    backgroundColor: "var(--secondary)",
                    borderRadius: "var(--radius)",
                    fontSize: "0.8rem"
                  }}>
                    {passwordRules.map((rule, i) => (
                      <div key={i} style={{ 
                        display: "flex", 
                        alignItems: "center", 
                        gap: "0.5rem",
                        color: rule.met ? "var(--success)" : "var(--secondary-foreground)",
                        transition: "color 0.2s ease"
                      }}>
                        <span style={{ fontSize: "0.9rem" }}>{rule.met ? "✅" : "○"}</span>
                        <span style={{ textDecoration: rule.met ? "line-through" : "none", opacity: rule.met ? 0.7 : 1 }}>
                          {rule.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>Confirm Password</label>
            <div style={{ position: "relative" }}>
              <input 
                type={showPassword ? "text" : "password"}
                className="input" 
                required 
                value={confirmPassword} 
                onChange={(e) => setConfirmPassword(e.target.value)} 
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
                  color: "var(--secondary-foreground)",
                  padding: "0.25rem",
                  display: "flex",
                  alignItems: "center"
                }}
                tabIndex={-1}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "🙈" : "👁️"}
              </button>
            </div>
            {confirmPassword.length > 0 && !passwordsMatch && (
              <p style={{ color: "var(--destructive)", fontSize: "0.8rem", marginTop: "0.4rem", margin: "0.4rem 0 0 0" }}>
                ⚠️ Passwords do not match
              </p>
            )}
            {confirmPassword.length > 0 && passwordsMatch && (
              <p style={{ color: "var(--success)", fontSize: "0.8rem", marginTop: "0.4rem", margin: "0.4rem 0 0 0" }}>
                ✅ Passwords match
              </p>
            )}
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: "100%", marginTop: "1rem" }}
            disabled={!canSubmit}
          >
            Sign Up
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
