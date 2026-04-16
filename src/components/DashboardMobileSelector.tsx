"use client";

import React, { useState } from "react";

export interface TabConfig {
  id: string;
  label: string;
  icon: string;
  badgeKey?: string;
  badgeColor?: string;
}

interface DashboardMobileSelectorProps {
  activeTab: string;
  setActiveTab: (id: string) => void;
  tabs: TabConfig[];
  badges?: Record<string, number>;
}

export default function DashboardMobileSelector({
  activeTab,
  setActiveTab,
  tabs,
  badges = {}
}: DashboardMobileSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const currentTab = tabs.find(t => t.id === activeTab) || tabs[0];

  return (
    <div style={{ 
      position: "sticky", 
      top: "var(--header-height)", 
      zIndex: 51, 
      marginBottom: "1.5rem",
      background: "var(--background)",
      paddingTop: "0.5rem"
    }} className="mobile-only">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="card"
        style={{
          width: "100%",
          padding: "1rem",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          cursor: "pointer",
          textAlign: "left",
          border: "1px solid var(--border)",
          background: "var(--card)",
          zIndex: 51,
          borderRadius: "var(--radius-xl)"
        }}
      >
        <span style={{ display: "flex", alignItems: "center", gap: "0.75rem", fontWeight: 600 }}>
          {currentTab.icon} {currentTab.label}
        </span>
        <span style={{ 
          fontSize: "0.8rem", 
          transition: "transform 0.2s", 
          transform: isOpen ? "rotate(180deg)" : "rotate(0)",
          opacity: 0.6
        }}>
          ▼
        </span>
      </button>

      {isOpen && (
        <>
          <div 
            onClick={() => setIsOpen(false)}
            style={{ 
              position: "fixed", 
              top: 0, 
              left: 0, 
              right: 0, 
              bottom: 0, 
              zIndex: 50,
              backgroundColor: "rgba(0,0,0,0.05)",
              backdropFilter: "blur(2px)"
            }} 
          />
          <div className="card animate-fade-in" style={{
            position: "absolute",
            top: "100%",
            left: 0,
            right: 0,
            marginTop: "0.5rem",
            zIndex: 60,
            padding: "0.5rem",
            maxHeight: "350px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "0.25rem",
            boxShadow: "var(--shadow-xl)",
            border: "1px solid var(--border)",
            borderRadius: "var(--radius-xl)"
          }}>
            {tabs.map(tab => {
              const count = tab.badgeKey ? badges[tab.badgeKey] : 0;
              return (
                <button
                  key={tab.id}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setIsOpen(false);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                  className={`dashboard-tab-btn${activeTab === tab.id ? " active" : ""}`}
                  style={{ 
                    justifyContent: "space-between", 
                    padding: "0.75rem 1rem",
                    border: "none",
                    width: "100%",
                    borderRadius: "var(--radius)"
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    {tab.icon} {tab.label}
                  </span>
                  {count > 0 && (
                    <span style={{ 
                      backgroundColor: tab.badgeColor || "var(--primary)", 
                      color: tab.badgeColor ? "white" : "var(--primary-foreground)", 
                      borderRadius: "1rem", 
                      padding: "0.1rem 0.5rem", 
                      fontSize: "0.65rem", 
                      fontWeight: "bold" 
                    }}>
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
