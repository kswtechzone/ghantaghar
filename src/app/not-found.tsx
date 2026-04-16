import Link from "next/link";

export default function NotFound() {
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
        backgroundColor: "var(--background)",
        padding: "3rem",
        borderRadius: "var(--radius-xl)",
        maxWidth: "500px",
        width: "100%"
      }}>
        <div style={{ fontSize: "6rem", marginBottom: "1rem" }}>🧭</div>
        <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem", color: "var(--foreground)" }}>404</h1>
        <h2 style={{ fontSize: "1.25rem", marginBottom: "1rem", color: "var(--foreground)" }}>Page Not Found</h2>
        <p style={{ color: "var(--secondary-foreground)", marginBottom: "2.5rem", lineHeight: 1.6 }}>
          The page you're searching for seems to have vanished into thin air. Let's get you back on track.
        </p>
        
        <Link href="/" className="btn btn-primary" style={{ padding: "0.8rem 2.5rem", display: "inline-block" }}>
          🏠 Back to Homepage
        </Link>
      </div>
    </div>
  );
}
