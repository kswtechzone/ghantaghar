"use client";

import { useState } from "react";

export default function ContactPage() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus("loading");

    // Simulate API call
    setTimeout(() => {
      setStatus("success");
    }, 1500);
  };

  return (
    <div className="container animate-fade-in" style={{ padding: "4rem 1rem", minHeight: "80vh" }}>
      <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center", marginBottom: "3rem" }}>
        <h1 style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)", marginBottom: "1rem" }}>Get in <span style={{ color: "var(--primary)" }}>Touch</span></h1>
        <p style={{ color: "var(--secondary-foreground)", fontSize: "1.1rem" }}>
          Have questions or need assistance with your booking? Our team is here to help you 24/7.
        </p>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: "2rem",
        alignItems: "start"
      }}>
        {/* Contact Info */}
        <div className="card" style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
          <div>
            <h3 style={{ marginBottom: "1rem", color: "var(--primary)" }}>Contact Information</h3>
            <p style={{ margin: "0 0 1.5rem 0", fontSize: "0.9rem", color: "var(--secondary-foreground)", fontStyle: "italic" }}>
              Managed and operated by <a href="https://kswtechzone.com" target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "underline" }}>KSW TechZone</a>
            </p>
            <p style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
              <span style={{ fontSize: "1.5rem" }}>📍</span>
              <span>N. University St, Vermillion, South Dakota, USA</span>
            </p>
            <p style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
              <span style={{ fontSize: "1.5rem" }}>📞</span>
              <span>+1-7378995283</span>
            </p>
            <p style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "1rem" }}>
              <span style={{ fontSize: "1.5rem" }}>✉️</span>
              <a href="mailto:hourlyplace@gmail.com" style={{ color: "inherit", textDecoration: "underline" }}>hourlyplace@gmail.com</a>
            </p>
          </div>

          <div>
            <h3 style={{ marginBottom: "1rem", color: "var(--primary)" }}>Business Hours</h3>
            <p style={{ margin: 0 }}>Monday - Friday: 9 AM - 6 PM</p>
            <p style={{ margin: 0 }}>Saturday - Sunday: 10 AM - 4 PM</p>
            <p style={{ marginTop: "1rem", fontWeight: "bold", fontStyle: "italic" }}>* Support available 24/7 via email</p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="card">
          {status === "success" ? (
            <div style={{ textAlign: "center", padding: "2rem" }}>
              <div style={{ fontSize: "4rem", marginBottom: "1rem" }}>✅</div>
              <h3>Message Sent!</h3>
              <p style={{ color: "var(--secondary-foreground)" }}>We've received your message and will get back to you shortly.</p>
              <button
                onClick={() => setStatus("idle")}
                className="btn btn-primary"
                style={{ marginTop: "1rem" }}
              >
                Send Another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <label className="label" htmlFor="name">Full Name</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  className="input"
                  placeholder="John Doe"
                  required
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <label className="label" htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="input"
                  placeholder="john@example.com"
                  required
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <label className="label" htmlFor="subject">Subject</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  className="input"
                  placeholder="How can we help?"
                  required
                />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                <label className="label" htmlFor="message">Message</label>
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
  );
}
