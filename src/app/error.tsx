"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error(error);
  }, [error]);

  return (
    <div className="container" style={{
      minHeight: "70vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "2rem",
      textAlign: "center"
    }}>
      <div style={{
        backgroundColor: "rgba(239, 68, 68, 0.05)",
        padding: "3rem",
        borderRadius: "var(--radius-xl)",
        border: "1px solid rgba(239, 68, 68, 0.1)",
        maxWidth: "500px",
        width: "100%",
        boxShadow: "var(--shadow-lg)"
      }}>
        <div style={{ fontSize: "5rem", marginBottom: "1.5rem" }}>🚦</div>
        <h1 style={{ fontSize: "2rem", marginBottom: "1rem", color: "var(--foreground)" }}>Oops! Something stalled.</h1>
        <p style={{ color: "var(--secondary-foreground)", marginBottom: "2.5rem", lineHeight: 1.6 }}>
          We encountered an unexpected error while preparing this page. It might be a momentary glitch in the gravity.
        </p>
        
        <div style={{ display: "flex", gap: "1rem", justifyContent: "center" }}>
          <button
            onClick={() => reset()}
            className="btn btn-primary"
            style={{ padding: "0.75rem 2rem" }}
          >
            🔄 Try Again
          </button>
          
          <Link href="/" className="btn btn-outline" style={{ padding: "0.75rem 2rem" }}>
            🏠 Back Home
          </Link>
        </div>
        
        {error.digest && (
          <p style={{ marginTop: "2rem", fontSize: "0.7rem", color: "var(--secondary-foreground)", opacity: 0.5 }}>
            Error Reference: {error.digest}
          </p>
        )}
      </div>
    </div>
  );
}
