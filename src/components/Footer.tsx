import Link from "next/link";

const socialLinks = [
  {
    label: "WhatsApp",
    href: "https://wa.me/9779863198323?text=Hi%20Ghantaghar!%20I%27d%20like%20to%20know%20more%20about%20hourly%20hotel%20bookings.",
    icon: "💬",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/sharer/sharer.php?u=https://ghantaghar.org",
    icon: "📘",
  },
  {
    label: "Twitter",
    href: "https://twitter.com/intent/tweet?text=Book%20hourly%20hotels%20in%20Nepal%20with%20Ghantaghar%20-%20Nepal%27s%20first%20hourly%20hotel%20platform!&url=https://ghantaghar.org",
    icon: "𝕏",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/sharing/share-offsite/?url=https://ghantaghar.org",
    icon: "🔗",
  },
];

export default function Footer({ userRole }: { userRole?: string }) {
  return (
    <footer
      style={{
        backgroundColor: "var(--card)",
        borderTop: "1px solid var(--border)",
        padding: "3rem 1rem 1.5rem",
        marginTop: "auto",
      }}
    >
      <div
        className="container"
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "2rem",
        }}
      >
        {/* Brand & Description */}
        <div>
          <h3
            style={{
              margin: "0 0 0.75rem 0",
              fontSize: "1.5rem",
              color: "var(--primary)",
            }}
          >
            Ghantaghar
          </h3>
          <p
            style={{
              color: "var(--secondary-foreground)",
              fontSize: "0.9rem",
              lineHeight: 1.6,
            }}
          >
            Nepal&apos;s first and most trusted platform for booking{" "}
            <strong>hourly hotels</strong>, <strong>short-term stays</strong>,
            and <strong>day-use rooms</strong>. Pay only for the hours you need
            — no hidden charges, no commitment.
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h4
            style={{
              margin: "0 0 0.75rem 0",
              fontSize: "1rem",
              color: "var(--foreground)",
            }}
          >
            Quick Links
          </h4>
          <nav style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
            <Link
              href="/search"
              style={{
                color: "var(--secondary-foreground)",
                textDecoration: "none",
                fontSize: "0.9rem",
              }}
            >
              Find Hourly Rooms
            </Link>
            <Link
              href="/about"
              style={{
                color: "var(--secondary-foreground)",
                textDecoration: "none",
                fontSize: "0.9rem",
              }}
            >
              About Us
            </Link>
            <Link
              href="/blogs"
              style={{
                color: "var(--secondary-foreground)",
                textDecoration: "none",
                fontSize: "0.9rem",
              }}
            >
              Read Our Blogs
            </Link>
            <Link
              href="/contact"
              style={{
                color: "var(--secondary-foreground)",
                textDecoration: "none",
                fontSize: "0.9rem",
              }}
            >
              Contact Us
            </Link>
            {!userRole || userRole === "USER" ? (
              <Link
                href="/register"
                style={{
                  color: "var(--secondary-foreground)",
                  textDecoration: "none",
                  fontSize: "0.9rem",
                }}
              >
                Become a Vendor
              </Link>
            ) : null}
          </nav>
        </div>

        {/* Contact Info */}
        <div>
          <h4
            style={{
              margin: "0 0 0.75rem 0",
              fontSize: "1rem",
              color: "var(--foreground)",
            }}
          >
            Contact
          </h4>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "0.5rem",
              fontSize: "0.9rem",
              color: "var(--secondary-foreground)",
            }}
          >
            <span>📍 Kathmandu, Nepal</span>
            <span>📞 +977-9863198323</span>
            <a
              href="mailto:kswtechzone@gmail.com"
              style={{ color: "inherit", textDecoration: "underline" }}
            >
              ✉️ kswtechzone@gmail.com
            </a>
          </div>
        </div>

        {/* Follow / Social */}
        <div>
          <h4
            style={{
              margin: "0 0 0.75rem 0",
              fontSize: "1rem",
              color: "var(--foreground)",
            }}
          >
            Share Ghantaghar
          </h4>
          <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
            {socialLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Share on ${link.label}`}
                title={`Share on ${link.label}`}
                style={{
                  fontSize: "1.25rem",
                  textDecoration: "none",
                  color: "var(--secondary-foreground)",
                  transition: "color 0.2s",
                }}
              >
                {link.icon}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div
        style={{
          width: "100%",
          height: "1px",
          backgroundColor: "var(--border)",
          margin: "2rem 0 1rem",
        }}
      />

      {/* Bottom bar */}
      <div
        className="container"
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0.5rem",
          textAlign: "center",
        }}
      >
        <p
          style={{
            color: "var(--secondary-foreground)",
            fontSize: "0.8rem",
            margin: 0,
          }}
        >
          Managed and operated by{" "}
          <a
            href="https://kswtechzone.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "inherit", textDecoration: "underline" }}
          >
            KSW TechZone
          </a>{" "}
          | Kathmandu, Nepal | +977-9863198323
        </p>
        <p
          style={{
            color: "var(--secondary-foreground)",
            fontSize: "0.8rem",
            margin: 0,
          }}
        >
          &copy; {new Date().getFullYear()} Ghantaghar — Nepal&apos;s First
          Hourly Hotel Platform. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
