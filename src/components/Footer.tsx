import Link from "next/link";

export default function Footer({ userRole }: { userRole?: string }) {
  return (
    <footer style={{
      backgroundColor: "var(--card)",
      borderTop: "1px solid var(--border)",
      padding: "3rem 1rem",
      marginTop: "auto"
    }}>
      <div className="container" style={{
        display: "flex",
        flexDirection: "column",
        gap: "2rem",
        alignItems: "center",
        textAlign: "center"
      }}>
        <div>
          <h3 style={{ margin: "0 0 1rem 0", fontSize: "1.5rem", color: "var(--primary)" }}>Hourlyplace</h3>
          <p style={{ color: "var(--secondary-foreground)", maxWidth: "400px", margin: "0 auto" }}>
            The premium platform for booking short-term stays, hourly rooms, and premium accommodations with ease.
          </p>
        </div>

        <div style={{ display: "flex", gap: "2rem", flexWrap: "wrap", justifyContent: "center" }}>
          <Link href="/search" style={{ color: "var(--foreground)", textDecoration: "none", fontWeight: 500 }}>
            Find Rooms
          </Link>
          <Link href="/blogs" style={{ color: "var(--foreground)", textDecoration: "none", fontWeight: 500 }}>
            Read Our Blogs
          </Link>
          <Link href="/contact" style={{ color: "var(--foreground)", textDecoration: "none", fontWeight: 500 }}>
            Contact Us
          </Link>
          {!userRole || userRole === "USER" ? (
            <Link href="/register" style={{ color: "var(--foreground)", textDecoration: "none", fontWeight: 500 }}>
              Become a Vendor
            </Link>
          ) : null}
        </div>

        <div style={{ width: "100%", height: "1px", backgroundColor: "var(--border)", margin: "1rem 0" }} />

        <p style={{ color: "var(--secondary-foreground)", fontSize: "0.875rem", margin: "1rem 0" }}>
          Managed and operated by <a href="https://kswtechzone.com" target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "underline" }}>KSW TechZone</a> | N.University St, Vermillion, SD, USA | <a href="mailto:kswtechzone@gmail.com" style={{ color: "inherit", textDecoration: "underline" }}>kswtechzone@gmail.com</a>
        </p>

        <p style={{ color: "var(--secondary-foreground)", fontSize: "0.875rem", margin: 0 }}>
          &copy; {new Date().getFullYear()} Hourlyplace. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
