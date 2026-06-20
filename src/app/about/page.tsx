"use client";

import Link from "next/link";

const stats = [
  { label: "Hotels Listed", value: "500+" },
  { label: "Cities Covered", value: "50+" },
  { label: "Happy Customers", value: "10,000+" },
  { label: "Hours Booked", value: "100,000+" },
];

const features = [
  {
    title: "Hourly Hotel Bookings",
    desc: "Book hotels by the hour — pay only for the time you need. Perfect for layovers, meetings, day-use, or a quick rest.",
  },
  {
    title: "Short-Term Stays",
    desc: "Need a room for a few hours or a full day? Our short-term stay options give you maximum flexibility with minimum commitment.",
  },
  {
    title: "First in Nepal",
    desc: "Ghantaghar pioneered the hourly hotel concept in Nepal. We were the first platform to offer pay-by-the-hour room bookings across the country.",
  },
  {
    title: "Trusted by Thousands",
    desc: "From Kathmandu to Pokhara, thousands of travelers trust Ghantaghar for reliable, affordable, and flexible hourly accommodations.",
  },
];

const socialShareLinks = [
  {
    label: "WhatsApp",
    href: "https://wa.me/9779863198323?text=Check%20out%20Ghantaghar%20-%20Nepal%27s%20first%20hourly%20hotel%20platform!%20https://ghantaghar.org/about",
    icon: "💬",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/sharer/sharer.php?u=https://ghantaghar.org/about",
    icon: "📘",
  },
  {
    label: "Twitter",
    href: "https://twitter.com/intent/tweet?text=Discover%20Ghantaghar%20-%20Nepal%27s%20first%20hourly%20hotel%20platform!&url=https://ghantaghar.org/about",
    icon: "𝕏",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/sharing/share-offsite/?url=https://ghantaghar.org/about",
    icon: "🔗",
  },
  {
    label: "Telegram",
    href: "https://t.me/share/url?url=https://ghantaghar.org/about&text=Ghantaghar%20-%20Nepal%27s%20First%20Hourly%20Hotel%20Platform",
    icon: "✈️",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": "https://ghantaghar.org/about",
      name: "About Ghantaghar — Nepal's First Hourly Hotel Platform",
      description:
        "Ghantaghar is Nepal's first and most trusted platform for booking hourly hotels, short-term stays, and day-use rooms.",
      breadcrumb: {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: "https://ghantaghar.org" },
          {
            "@type": "ListItem",
            position: 2,
            name: "About",
            item: "https://ghantaghar.org/about",
          },
        ],
      },
    },
    {
      "@type": "Organization",
      "@id": "https://ghantaghar.org#organization",
      name: "Ghantaghar",
      url: "https://ghantaghar.org",
      description:
        "Nepal's first and most trusted platform for booking hourly hotels, short-term stays, and day-use rooms.",
      address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
      contactPoint: {
        "@type": "ContactPoint",
        telephone: "+977-9863198323",
        contactType: "customer service",
        email: "kswtechzone@gmail.com",
      },
      sameAs: ["https://kswtechzone.com", "https://sanjaykumarsingh.com.np"],
    },
  ],
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="container animate-fade-in" style={{ padding: "4rem 1rem" }}>
        {/* Hero */}
        <div style={{ textAlign: "center", maxWidth: "800px", margin: "0 auto 4rem" }}>
          <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", marginBottom: "1rem" }}>
            About <span style={{ color: "var(--primary)" }}>Ghantaghar</span>
          </h1>
          <p
            style={{
              fontSize: "clamp(1.1rem, 2.5vw, 1.3rem)",
              color: "var(--secondary-foreground)",
              lineHeight: 1.7,
            }}
          >
            Nepal&apos;s first and most trusted platform for{" "}
            <strong>hourly hotel bookings</strong>,{" "}
            <strong>short-term stays</strong>, and <strong>day-use rooms</strong>.
            We&apos;re changing how Nepal travels — one hour at a time.
          </p>
        </div>

        {/* Mission / Story */}
        <div
          className="card"
          style={{
            maxWidth: "900px",
            margin: "0 auto 3rem",
            padding: "2.5rem",
          }}
        >
          <h2 style={{ color: "var(--primary)", marginBottom: "1.5rem" }}>
            Our Story
          </h2>
          <div
            style={{
              color: "var(--secondary-foreground)",
              lineHeight: 1.8,
              display: "flex",
              flexDirection: "column",
              gap: "1rem",
            }}
          >
            <p>
              Ghantaghar was born from a simple observation: travelers in Nepal
              often need a room for just a few hours — between flights, during
              long layovers, for a quick power nap, or a private meeting —
              but traditional hotels only offer full-night bookings. We saw a gap
              and built Nepal&apos;s first <strong>hourly hotel platform</strong>{" "}
              to fill it.
            </p>
            <p>
              Today, Ghantaghar connects thousands of travelers with the best{" "}
              <strong>hourly stays</strong> and <strong>short-term accommodations</strong>{" "}
              across Kathmandu, Pokhara, Chitwan, and 50+ cities nationwide.
              Whether you need a <strong>ghantaghar hotel</strong> near the
              airport for a 3-hour layover or a day-use room for remote work,
              we&apos;ve got you covered.
            </p>
            <p>
              Our platform is managed and operated by{" "}
              <a
                href="https://kswtechzone.com"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--primary)", textDecoration: "underline" }}
              >
                KSW TechZone
              </a>
              , a Nepal-based technology company specializing in digital
              platforms and booking solutions, in collaboration with{" "}
              <a
                href="https://sanjaykumarsingh.com.np"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--primary)", textDecoration: "underline" }}
              >
                Sanjay Kumar Singh
              </a>
              .
            </p>
          </div>
        </div>

        {/* Why Ghantaghar */}
        <h2
          style={{
            textAlign: "center",
            fontSize: "clamp(1.5rem, 4vw, 2rem)",
            marginBottom: "2rem",
          }}
        >
          Why Choose <span style={{ color: "var(--primary)" }}>Ghantaghar</span>
        </h2>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1.5rem",
            maxWidth: "1100px",
            margin: "0 auto 3rem",
          }}
        >
          {features.map((f) => (
            <div className="card" key={f.title} style={{ padding: "1.5rem" }}>
              <h3
                style={{
                  color: "var(--primary)",
                  marginBottom: "0.75rem",
                  fontSize: "1.1rem",
                }}
              >
                {f.title}
              </h3>
              <p
                style={{
                  color: "var(--secondary-foreground)",
                  lineHeight: 1.6,
                  margin: 0,
                }}
              >
                {f.desc}
              </p>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
            gap: "1.5rem",
            maxWidth: "800px",
            margin: "0 auto 3rem",
            textAlign: "center",
          }}
        >
          {stats.map((s) => (
            <div key={s.label} className="card" style={{ padding: "1.5rem" }}>
              <div
                style={{
                  fontSize: "2rem",
                  fontWeight: "bold",
                  color: "var(--primary)",
                  marginBottom: "0.25rem",
                }}
              >
                {s.value}
              </div>
              <div
                style={{
                  fontSize: "0.9rem",
                  color: "var(--secondary-foreground)",
                }}
              >
                {s.label}
              </div>
            </div>
          ))}
        </div>

        {/* CTA + Interlinks */}
        <div
          className="card"
          style={{
            maxWidth: "600px",
            margin: "0 auto 3rem",
            textAlign: "center",
            padding: "2.5rem",
          }}
        >
          <h2 style={{ color: "var(--primary)", marginBottom: "1rem" }}>
            Ready to Book?
          </h2>
          <p
            style={{
              color: "var(--secondary-foreground)",
              marginBottom: "1.5rem",
              lineHeight: 1.6,
            }}
          >
            Browse the best <strong>hourly hotels in Nepal</strong> and book a
            room for exactly how long you need it. No minimum night —
            just pure flexibility.
          </p>
          <div
            style={{
              display: "flex",
              gap: "1rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Link href="/search" className="btn btn-primary" style={{ padding: "0.75rem 1.5rem" }}>
              Find Hourly Hotels
            </Link>
            <Link href="/contact" className="btn" style={{ padding: "0.75rem 1.5rem", backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}>
              Contact Us
            </Link>
            <Link href="/blogs" className="btn" style={{ padding: "0.75rem 1.5rem", backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}>
              Read Our Blog
            </Link>
          </div>
        </div>

        {/* Social Share */}
        <div style={{ textAlign: "center" }}>
          <h3
            style={{
              marginBottom: "1rem",
              color: "var(--foreground)",
              fontSize: "1rem",
            }}
          >
            Share Ghantaghar with Your Network
          </h3>
          <div
            style={{
              display: "flex",
              gap: "0.75rem",
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            {socialShareLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Share on ${link.label}`}
                title={`Share on ${link.label}`}
                style={{
                  fontSize: "1.5rem",
                  textDecoration: "none",
                  color: "var(--secondary-foreground)",
                }}
              >
                {link.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
