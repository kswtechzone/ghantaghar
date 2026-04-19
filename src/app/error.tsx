'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error('UI Crash Captured:', error);
  }, [error]);

  return (
    <div className="container" style={{ 
      padding: "4rem 1rem", 
      textAlign: "center",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "60vh",
      gap: "1.5rem"
    }}>
      <div style={{ fontSize: "4rem" }}>🚧</div>
      <h2 style={{ fontSize: "2rem", margin: 0 }}>Something went wrong!</h2>
      <p style={{ color: "var(--secondary-foreground)", maxWidth: "500px", margin: "0 auto" }}>
        We encountered an unexpected error while rendering this page. Our technical team has been notified.
      </p>
      
      <div style={{ display: "flex", gap: "1rem" }}>
        <button
          className="btn btn-primary"
          onClick={() => reset()}
        >
          Try again
        </button>
        <Link href="/" className="btn btn-outline">
          Return Home
        </Link>
      </div>

      {process.env.NODE_ENV === 'development' && (
        <div style={{ 
          marginTop: "2rem", 
          padding: "1rem", 
          backgroundColor: "#fef2f2", 
          border: "1px solid #fee2e2",
          borderRadius: "var(--radius)",
          textAlign: "left",
          width: "100%",
          maxWidth: "800px",
          overflow: "auto"
        }}>
          <h4 style={{ color: "#991b1b", margin: "0 0 0.5rem 0" }}>Debug Info (Dev Only):</h4>
          <pre style={{ fontSize: "0.8rem", color: "#b91c1c", margin: 0 }}>
            {error.stack}
          </pre>
        </div>
      )}
    </div>
  );
}
