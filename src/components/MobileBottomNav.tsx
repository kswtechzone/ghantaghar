"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function MobileBottomNav({ user }: { user: { id: string; role: string } | null }) {
  const pathname = usePathname();

  const isActive = (path: string) => pathname.startsWith(path);

  const tabs = [
    { href: "/", label: "Home", icon: "🏠", auth: false },
    { href: "/search", label: "Search", icon: "🔍", auth: false },
    ...(user ? [{ href: "/dashboard/user?tab=BOOKINGS", label: "Bookings", icon: "📋", auth: true }] : []),
    ...(user
      ? [{ href: "/profile", label: "Profile", icon: "👤", auth: true }]
      : [{ href: "/login", label: "Login", icon: "👤", auth: false }]
    ),
  ];

  return (
    <nav className="mobile-bottom-nav">
      {tabs.map((tab) => (
        <Link
          key={tab.href}
          href={tab.href}
          className={`mobile-bottom-nav-item ${isActive(tab.href) ? "active" : ""}`}
        >
          <span className="mobile-bottom-nav-icon">{tab.icon}</span>
          <span className="mobile-bottom-nav-label">{tab.label}</span>
        </Link>
      ))}
    </nav>
  );
}
