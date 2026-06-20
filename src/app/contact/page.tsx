"use client";

import { useState } from "react";
import Link from "next/link";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "Ghantaghar",
  description:
    "Nepal's first and most trusted platform for booking hourly hotels, short-term stays, and day-use rooms.",
  url: "https://ghantaghar.org",
  telephone: "+977-9863198323",
  email: "kswtechzone@gmail.com",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Kathmandu",
    addressCountry: "NP",
  },
  areaServed: "Nepal",
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+977-9863198323",
    contactType: "customer service",
    availableLanguage: ["English", "Nepali"],
  },
  sameAs: ["https://kswtechzone.com", "https://sanjaykumarsingh.com.np"],
};

const socialShareLinks = [
  {
    label: "WhatsApp",
    href: "https://wa.me/9779863198323?text=Hi%20Ghantaghar!%20I%20need%20help%20with%20hourly%20hotel%20booking.",
    icon: "💬",
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/sharer/sharer.php?u=https://ghantaghar.org/contact",
    icon: "📘",
  },
  {
    label: "Twitter",
    href: "https://twitter.com/intent/tweet?text=Contact%20Ghantaghar%20-%20Nepal%27s%20first%20hourly%20hotel%20platform&url=https://ghantaghar.org/contact",
    icon: "𝕏",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/sharing/share-offsite/?url=https://ghantaghar.org/contact",
    icon: "🔗",
  },
  {
    label: "Telegram",
    href: "https://t.me/share/url?url=https://ghantaghar.org/contact&text=Contact%20Ghantaghar%20-%20Hourly%20Hotel%20Nepal",
    icon: "✈️",
  },
];

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("loading");
    setTimeout(() => {
      setStatus("success");
    }, 1500);
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div
        className="container animate-fade-in"
        style={{ padding: "4rem 1rem", minHeight: "80vh" }}
      >
        <div
          style={{
            maxWidth: "800px",
            margin: "0 auto",
            textAlign: "center",
            marginBottom: "3rem",
          }}
        >
          <h1
            style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", marginBottom: "1rem" }}
          >
            Get in <span style={{ color: "var(--primary)" }}>Touch</span>
          </h1>
          <p
            style={{
              color: "var(--secondary-foreground)",
              fontSize: "1.1rem",
              lineHeight: 1.7,
            }}
          >
            Have questions about <strong>hourly hotel bookings</strong>,{" "}
            <strong>short-term stays</strong>, or <strong>day-use rooms</strong>{" "}
            in Nepal? Our team is here to help you 24/7. Whether you&apos;re
            looking for <strong>Ghantaghar hotels near me</strong> or need
            assistance with an existing booking — just reach out.
          </p>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "2rem",
            alignItems: "start",
          }}
        >
          {/* Contact Info */}
          <div
            className="card"
            style={{ display: "flex", flexDirection: "column", gap: "2rem" }}
          >
            <div>
              <h3 style={{ marginBottom: "1rem", color: "var(--primary)" }}>
                Contact Information
              </h3>
              <p
                style={{
                  margin: "0 0 1.5rem 0",
                  fontSize: "0.9rem",
                  color: "var(--secondary-foreground)",
                  fontStyle: "italic",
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
                — Nepal&apos;s leading tech solutions provider for{" "}
                <strong>hourly hotel booking platforms</strong> and digital
                services.
              </p>
              <p
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>📍</span>
                <span>
                  <strong>Kathmandu, Nepal</strong> — Serving hourly hotel
                  customers nationwide
                </span>
              </p>
              <p
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>📞</span>
                <span>
                  <strong>+977-9863198323</strong> — Call or WhatsApp for instant
                  support on hourly stays
                </span>
              </p>
              <p
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>✉️</span>
                <a
                  href="mailto:kswtechzone@gmail.com"
                  style={{ color: "inherit", textDecoration: "underline" }}
                >
                  kswtechzone@gmail.com
                </a>
              </p>
              <p
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1rem",
                }}
              >
                <span style={{ fontSize: "1.5rem" }}>🌐</span>
                <a
                  href="https://sanjaykumarsingh.com.np"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "inherit", textDecoration: "underline" }}
                >
                  sanjaykumarsingh.com.np
                </a>
              </p>
            </div>

            <div>
              <h3 style={{ marginBottom: "1rem", color: "var(--primary)" }}>
                Business Hours
              </h3>
              <p style={{ margin: 0 }}>Monday - Friday: 9 AM - 6 PM</p>
              <p style={{ margin: 0 }}>Saturday - Sunday: 10 AM - 4 PM</p>
              <p
                style={{
                  marginTop: "1rem",
                  fontWeight: "bold",
                  fontStyle: "italic",
                }}
              >
                * Support available 24/7 via WhatsApp & email for hourly hotel
                bookings
              </p>
            </div>

            {/* Social Share — Contact */}
            <div>
              <h3 style={{ marginBottom: "1rem", color: "var(--primary)" }}>
                Share This Page
              </h3>
              <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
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

            {/* Interlinks */}
            <div>
              <h3 style={{ marginBottom: "1rem", color: "var(--primary)" }}>
                Explore More
              </h3>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.5rem",
                }}
              >
                <Link
                  href="/about"
                  style={{ color: "var(--primary)", textDecoration: "underline" }}
                >
                  About Ghantaghar — Nepal&apos;s First Hourly Hotel Platform
                </Link>
                <Link
                  href="/search"
                  style={{ color: "var(--primary)", textDecoration: "underline" }}
                >
                  Browse Hourly Hotels & Short-Term Stays in Nepal
                </Link>
                <Link
                  href="/blogs"
                  style={{ color: "var(--primary)", textDecoration: "underline" }}
                >
                  Read Our Blog — Tips for Hourly Stays & Travel
                </Link>
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="card">
            {status === "success" ? (
              <div style={{ textAlign: "center", padding: "2rem" }}>
                <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>✅</div>
                <h3>Message Sent!</h3>
                <p style={{ color: "var(--secondary-foreground)" }}>
                  We&apos;ve received your message and will get back to you
                  shortly regarding your hourly hotel or short-term stay inquiry.
                </p>
                <button
                  onClick={() => setStatus("idle")}
                  className="btn btn-primary"
                  style={{ marginTop: "1rem" }}
                >
                  Send Another
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.5rem",
                }}
              >
                <h3 style={{ marginBottom: "0.5rem", color: "var(--primary)" }}>
                  Send Us a Message
                </h3>
                <p
                  style={{
                    color: "var(--secondary-foreground)",
                    fontSize: "0.9rem",
                    margin: 0,
                  }}
                >
                  Have a query about <strong>hourly hotel bookings in Nepal</strong>,{" "}
                  <strong>Ghantaghar hotels</strong>, or need help with your
                  reservation? Drop us a message and we&apos;ll respond promptly.
                </p>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  <label className="label" htmlFor="name">
                    Full Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    className="input"
                    placeholder="John Doe"
                    required
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  <label className="label" htmlFor="email">
                    Email Address
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    className="input"
                    placeholder="john@example.com"
                    required
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  <label className="label" htmlFor="subject">
                    Subject
                  </label>
                  <input
                    type="text"
                    id="subject"
                    name="subject"
                    className="input"
                    placeholder="How can we help?"
                    required
                  />
                </div>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.5rem",
                  }}
                >
                  <label className="label" htmlFor="message">
                    Message
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    className="input"
                    rows={5}
                    placeholder="Your message here..."
                    required
                    style={{ resize: "vertical" }}
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ height: "3.5rem" }}
                  disabled={status === "loading"}
                >
                  {status === "loading" ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
