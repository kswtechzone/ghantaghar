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

export const metadata: Metadata = {
  title: "Hourlyplace | Flexible Short-Term Stays & Hourly Rooms",
  description: "Book flexible short-term stays, hourly rooms, and premium accommodations with Hourlyplace. Perfect for layovers, meetings, or a quick rest.",
  keywords: "hourly rooms, short-term stays, day use hotels, micro-stays, hourly hotel booking, transit hotel",
  openGraph: {
    title: "Hourlyplace | Book Hotels by the Hour",
    description: "Discover and book premium hotel rooms by the hour. Pay only for the time you need.",
    url: "https://hourlyplace.com",
    siteName: "Hourlyplace",
    images: [
      {
        url: "/icon-512x512.png",
        width: 512,
        height: 512,
        alt: "Hourlyplace Logo",
      },
    ],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Hourlyplace | Flexible Short-Term Stays",
    description: "Book flexible short-term stays, hourly rooms, and premium accommodations.",
    images: ["/icon-512x512.png"],
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Hourlyplace",
  },
  icons: {
    icon: "/icon-192x192.png",
    shortcut: "/icon-192x192.png",
    apple: "/icon-192x192.png",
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
            <Link href="/" style={{ fontSize: "1.5rem", fontWeight: "bold", color: "var(--primary-foreground)" }}>
              Hourlyplace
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
