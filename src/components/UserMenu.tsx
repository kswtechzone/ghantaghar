"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import NotificationBell from "./NotificationBell";

export default function UserMenu({ user }: { user: any }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Derive dashboard link
  const dashboardLink = (user.role === "ADMIN" || user.role === "SUPER_ADMIN") ? "/admin/dashboard" : user.role === "VENDOR" ? "/dashboard/vendor" : "/dashboard/user";

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch(err) {
      console.error(err);
    }
  };

  return (
    <div 
      className="user-menu-container" 
      style={{ position: "relative" }}
      ref={menuRef}
      onMouseEnter={() => setIsOpen(true)}
      onMouseLeave={() => setIsOpen(false)}
    >
      <Link 
        href={dashboardLink} 
        style={{ 
          display: "flex", 
          alignItems: "center", 
          gap: "0.5rem", 
          fontWeight: "500", 
          padding: "0.5rem 1rem", 
          borderRadius: "100px", 
          backgroundColor: isOpen ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.2)", 
          color: "white",
          transition: "background-color 0.2s" 
        }}
      >
        <div style={{ position: "relative" }}>
          <div style={{ 
            width: "24px", 
            height: "24px", 
            borderRadius: "50%", 
            backgroundColor: user.image ? "transparent" : "white", 
            color: "var(--primary)", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center", 
            fontSize: "0.75rem", 
            fontWeight: "bold",
            overflow: "hidden"
          }}>
            {user.image ? (
              <img src={user.image} alt={user.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (
              user.name.charAt(0).toUpperCase()
            )}
          </div>
          {user.isVerified && (
            <div 
              title="Verified User" 
              style={{ 
                position: "absolute",
                bottom: "-2px",
                right: "-4px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "0.75rem",
                zIndex: 2,
                textShadow: "0 1px 2px rgba(0,0,0,0.3)"
              }}
            >
              ✅
            </div>
          )}
        </div>
        {user.name.split(" ")[0]}
      </Link>

      {isOpen && (
        <div style={{
          position: "absolute",
          top: "100%",
          right: 0,
          paddingTop: "0.5rem", // bridge the gap invisibly
          zIndex: 100
        }}>
          <div style={{
            width: "200px",
            backgroundColor: "var(--card)",
            color: "var(--card-foreground)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow-md)",
            overflow: "visible",
            display: "flex",
            flexDirection: "column"
          }}>
            <div className="nav-notification-mobile" style={{ borderBottom: "1px solid var(--border)" }}>
              <div 
                onClick={(e) => {
                  // Find the bell button inside and click it
                  const bellBtn = (e.currentTarget as HTMLElement).querySelector("button");
                  if (bellBtn && e.target !== bellBtn) bellBtn.click();
                }}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0.5rem 1rem", cursor: "pointer" }}
              >
                <span style={{ fontSize: "0.9rem", fontWeight: "bold" }}>Notifications</span>
                <NotificationBell />
              </div>
            </div>
            <Link href={dashboardLink} className="dropdown-item">Dashboard</Link>
            <Link href="/profile" className="dropdown-item">Update Profile</Link>
            <button onClick={handleLogout} className="dropdown-item" style={{ textAlign: "left", color: "var(--destructive)", borderTop: "1px solid var(--border)", background: "transparent", cursor: "pointer", fontSize: "1rem", outline: "none", border: "none" }}>
              Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
