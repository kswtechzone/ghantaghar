import Link from "next/link";
import "./globals.css";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import UserMenu from "@/components/UserMenu";
import NotificationBell from "@/components/NotificationBell";
import Footer from "@/components/Footer";
import CountryFlag from "@/components/CountryFlag";
import NavigationProgressBar from "@/components/NavigationProgressBar";
import ThemeToggle from "@/components/ThemeToggle";
import { Suspense } from "react";
import PwaRegistry from "@/components/PwaRegistry";
import MobileBottomNav from "@/components/MobileBottomNav";
import type { Metadata, Viewport } from "next";

export const viewport: Viewport = {
  themeColor: "#ffffff",
};

const siteUrl = "https://ghantaghar.org";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ghantaghar | Nepal's #1 Hourly Hotel & Short-Term Stay Platform",
    template: "%s | Ghantaghar",
  },
  description:
    "Ghantaghar is Nepal's first and most trusted platform for booking hourly hotels, short-term stays, and day-use rooms in Kathmandu and across Nepal. Pay only for the hours you need.",
  keywords:
    "hourly hotels, ghantaghar hotels, hourly stays, first hourly hotels in nepal, short-term stays, day use hotels, micro-stays, hourly hotel booking, transit hotel, hotel by the hour, pay by hour hotel, hourly rooms nepal, hotel near me hourly, hourly hotel kathmandu, short stay hotel, flex stay hotel, hourly accommodation",
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    title: "Ghantaghar | Nepal's #1 Hourly Hotel Booking Platform",
    description:
      "Book hourly hotels, short-term stays, and day-use rooms in Kathmandu and across Nepal. Pay only for the time you need — flexible, affordable, and hassle-free.",
    url: siteUrl,
    siteName: "Ghantaghar",
    images: [
      {
        url: "/icon-512x512.png",
        width: 512,
        height: 512,
        alt: "Ghantaghar - Nepal's Premier Hourly Hotel Booking Platform",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ghantaghar | Nepal's #1 Hourly Hotel Platform",
    description:
      "Book hourly hotels, short-term stays, and day-use rooms across Nepal. Pay only for the hours you need.",
    images: ["/icon-512x512.png"],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Ghantaghar",
  },
  icons: {
    icon: "/icon-192x192.png",
    shortcut: "/icon-192x192.png",
    apple: "/icon-192x192.png",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  let user = null;
  if (session) {
    user = await prisma.user.findUnique({ where: { id: session.userId } });
  }

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                name: "Ghantaghar",
                url: siteUrl,
                logo: `${siteUrl}/icon-512x512.png`,
                description:
                  "Nepal's first and most trusted platform for booking hourly hotels, short-term stays, and day-use rooms.",
                address: {
                  "@type": "PostalAddress",
                  addressLocality: "Kathmandu",
                  addressCountry: "NP",
                },
                contactPoint: {
                  "@type": "ContactPoint",
                  telephone: "+977-9863198323",
                  contactType: "customer service",
                  email: "kswtechzone@gmail.com",
                },
                sameAs: [
                  "https://kswtechzone.com",
                  "https://sanjaykumarsingh.com.np",
                ],
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                name: "Ghantaghar",
                url: siteUrl,
                description:
                  "Book hourly hotels, short-term stays, and day-use rooms in Kathmandu and across Nepal.",
                potentialAction: {
                  "@type": "SearchAction",
                  target: {
                    "@type": "EntryPoint",
                    urlTemplate: `${siteUrl}/search?q={search_term_string}`,
                  },
                  "query-input": "required name=search_term_string",
                },
              },
            ]),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var theme = localStorage.getItem('theme');
                  var supportDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches === true;
                  if (!theme && supportDarkMode) theme = 'dark';
                  if (!theme) theme = 'light';
                  document.documentElement.setAttribute('data-theme', theme);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>
        <PwaRegistry />
        <Suspense fallback={null}>
          <NavigationProgressBar />
        </Suspense>
        <header style={{ 
          backgroundColor: "var(--primary)",
          color: "var(--primary-foreground)",
          position: "sticky",
          top: 0,
          zIndex: 50,
          boxShadow: "var(--shadow-md)",
          height: "var(--header-height)",
          display: "flex",
          alignItems: "center"
        }}>
          <div className="container" style={{ 
            display: "flex", 
            justifyContent: "space-between", 
            alignItems: "center",
            paddingTop: "1rem",
            paddingBottom: "1rem"
          }}>
            <Link href="/" style={{ display: "flex", flexDirection: "column", lineHeight: 1.2, textDecoration: "none" }}>
              <span style={{ fontSize: "1.5rem", fontWeight: "bold", color: "var(--primary-foreground)" }}>
                Ghantaghar
              </span>
              <span style={{ fontSize: "0.65rem", color: "rgba(255,255,255,0.75)", fontWeight: 400, letterSpacing: "0.02em" }}>
                Nepal&apos;s First Hourly Hotel Platform
              </span>
            </Link>
            <nav style={{ display: "flex", gap: "0.75rem", alignItems: "center" }}>
              <ThemeToggle />
              
              {/* Full text button — desktop only */}
              <Link href="/search" className="nav-search-full btn" style={{ padding: "0.5rem 1rem", backgroundColor: "rgba(255,255,255,0.2)", color: "white" }}>Find Rooms</Link>
              {/* Icon button — mobile only */}
              <Link href="/search" className="nav-search-icon" aria-label="Search">🔍</Link>
              
              {user ? (
                <>
                  {user.role === "USER" && (
                    <Link href="/dashboard/user?tab=BOOKINGS" className="nav-search-full btn" style={{ padding: "0.5rem 1rem", backgroundColor: "rgba(255,255,255,0.2)", color: "white" }}>My Bookings</Link>
                  )}
                  <div className="nav-notification-desktop"><NotificationBell /></div>
                  <span className="nav-flag"><CountryFlag countryCode={user?.lastCountryCode ?? undefined} /></span>
                  <UserMenu user={user} />
                </>
              ) : (
                <>
                  <span className="nav-flag"><CountryFlag /></span>
                  <Link href="/login" className="btn" style={{ padding: "0.5rem 1rem", backgroundColor: "var(--secondary)", color: "var(--secondary-foreground)" }}>Sign In</Link>
                </>
              )}
            </nav>
          </div>
        </header>

        <main style={{ minHeight: "calc(100vh - 100px - 200px)" }} className="main-content">
          {children}
        </main>

        <Footer userRole={user?.role} />
        <MobileBottomNav user={user} />
      </body>
    </html>
  );
}
