"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

interface Notification {
  id: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export default function NotificationBell() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await fetch("/api/notifications");
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    
    // Rapid polling every 3 seconds for realtime without refresh
    const interval = setInterval(fetchNotifications, 3000);
    return () => clearInterval(interval);
  }, []);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAllAsRead = async () => {
    try {
      await fetch("/api/notifications", {
        method: "PATCH",
        body: JSON.stringify({ id: "all" })
      });
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div 
      style={{ position: "relative" }} 
    >
      <button 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          background: "transparent", 
          border: "none", 
          cursor: "pointer", 
          fontSize: "1.5rem",
          position: "relative",
          padding: "0.25rem 0.5rem"
        }}
      >
        <span>🔔</span>
        {unreadCount > 0 && (
          <span style={{
            position: "absolute",
            top: 0,
            right: 0,
            backgroundColor: "var(--destructive)",
            color: "white",
            fontSize: "0.75rem",
            width: "18px",
            height: "18px",
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: "bold"
          }}>
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <div 
            style={{ position: "fixed", top: 0, left: 0, right: 0, bottom: 0, zIndex: 90 }} 
            onClick={() => setIsOpen(false)} 
          />
          <div 
            className="animate-fade-in notification-dropdown"
            style={{
              overflowY: "auto",
              backgroundColor: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: "var(--radius)",
              boxShadow: "var(--shadow-lg)",
              zIndex: 100,
              display: "flex",
              flexDirection: "column",
            }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1rem", borderBottom: "1px solid var(--border)" }}>
              <h4 style={{ margin: 0 }}>Notifications</h4>
              {unreadCount > 0 && (
                <button 
                  onClick={markAllAsRead} 
                  style={{ fontSize: "0.75rem", background: "transparent", border: "none", color: "var(--primary)", cursor: "pointer" }}
                >
                  Mark all read
                </button>
              )}
            </div>
            
            {notifications.length === 0 ? (
              <p style={{ padding: "1.5rem 1rem", textAlign: "center", color: "var(--secondary-foreground)", margin: 0 }}>No notifications yet.</p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column" }}>
                {notifications.map((n) => {
                  const content = (
                    <div style={{ 
                      padding: "1rem", 
                      borderBottom: "1px solid var(--border)",
                      backgroundColor: n.isRead ? "transparent" : "var(--secondary)",
                      display: "flex",
                      gap: "0.75rem",
                      alignItems: "flex-start",
                      cursor: n.link ? "pointer" : "default"
                    }}>
                      {/* Unread red dot */}
                      <div style={{
                        minWidth: "8px",
                        height: "8px",
                        borderRadius: "50%",
                        backgroundColor: n.isRead ? "transparent" : "#ef4444",
                        marginTop: "0.35rem",
                        flexShrink: 0
                      }} />
                      <div style={{ flex: 1 }}>
                        <strong style={{ display: "block", fontSize: "0.875rem", marginBottom: "0.25rem", color: "var(--foreground)" }}>{n.title}</strong>
                        <p style={{ margin: 0, fontSize: "0.875rem", color: "var(--secondary-foreground)" }}>{n.message}</p>
                        <span style={{ fontSize: "0.75rem", color: "var(--secondary-foreground)", display: "block", marginTop: "0.5rem" }}>
                          {new Date(n.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  );
                  
                  if (n.link) {
                    return (
                      <Link href={n.link} key={n.id} style={{ textDecoration: "none" }} onClick={() => {
                        setIsOpen(false);
                        // Mark as read instantly in local state
                        if (!n.isRead) {
                          setNotifications(prev => prev.map(notif => notif.id === n.id ? { ...notif, isRead: true } : notif));
                          // Persist to server
                          fetch("/api/notifications", {
                            method: "PATCH",
                            body: JSON.stringify({ id: n.id })
                          }).catch(console.error);
                        }
                      }}>
                        {content}
                      </Link>
                    )
                  }
                  
                  return <div key={n.id}>{content}</div>;
                })}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
