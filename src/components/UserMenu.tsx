"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function UserMenu({ user }: { user: any }) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);

  // Derive dashboard link
  const dashboardLink = user.role === "ADMIN" ? "/admin/dashboard" : user.role === "VENDOR" ? "/dashboard/vendor" : "/dashboard/user";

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
        <div style={{ 
          width: "24px", 
          height: "24px", 
          borderRadius: "50%", 
          backgroundColor: "white", 
          color: "var(--primary)", 
          display: "flex", 
          alignItems: "center", 
          justifyContent: "center", 
          fontSize: "0.75rem", 
          fontWeight: "bold" 
        }}>
          {user.name.charAt(0).toUpperCase()}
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
            border: "1px solid var(--border)",
            borderRadius: "var(--radius)",
            boxShadow: "var(--shadow-md)",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column"
          }} className="animate-fade-in">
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
