"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const body = await res.json();
        throw new Error(body.error || "Login failed");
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
    <div className="container" style={{ maxWidth: "400px", padding: "4rem 1rem" }}>
      <div className="card animate-fade-in">
        <h2 style={{ textAlign: "center", marginBottom: "2rem" }}>Welcome Back</h2>
        
        {error && (
          <div style={{ padding: "1rem", backgroundColor: "var(--destructive)", color: "white", borderRadius: "var(--radius)", marginBottom: "1rem" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
          <div>
            <label style={{ display: "block", marginBottom: "0.5rem", fontWeight: "500" }}>Email</label>
            <input 
              type="email" 
              className="input" 
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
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
            <div style={{ textAlign: "right", marginTop: "0.25rem" }}>
              <Link href="/forgot-password" style={{ fontSize: "0.85rem", color: "var(--primary)" }}>
                Forgot Password?
              </Link>
            </div>
          </div>

          <button type="submit" className="btn btn-primary" style={{ width: "100%", marginTop: "1rem" }}>
            Sign In
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "2rem", color: "var(--secondary-foreground)" }}>
          Don't have an account? <Link href="/register" style={{ color: "var(--primary)" }}>Sign Up</Link>
        </p>
      </div>
    </div>
  );
}
