"use client";

import { useState } from "react";
import Link from "next/link";

interface LocationRibbonProps {
  districts: {
    id: string;
    name: string;
    cities: { id: string; name: string }[];
  }[];
}

export default function LocationRibbon({ districts }: LocationRibbonProps) {
  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);

  if (!districts || districts.length === 0) return null;

  return (
    <div style={{ 
      backgroundColor: "var(--primary)", 
      color: "var(--primary-foreground)",
      borderBottom: "1px solid rgba(0,0,0,0.1)",
      position: "relative",
      zIndex: 100
    }}>
      <div className="container" style={{ 
        display: "flex", 
        gap: "2.5rem", 
        padding: "0.75rem 1rem", 
        overflowX: "auto", 
        scrollbarWidth: "none",
        msOverflowStyle: "none"
      }}>
        <style dangerouslySetInnerHTML={{__html: `::-webkit-scrollbar { display: none; }`}} />
        
        {districts.map(district => (
          <div 
            key={district.id} 
            onMouseEnter={() => setHoveredDistrict(district.id)}
            onMouseLeave={() => setHoveredDistrict(null)}
            style={{ position: "relative" }}
          >
            <Link 
              href={`/search?district=${encodeURIComponent(district.name)}`}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.4rem",
                fontWeight: "500",
                fontSize: "0.95rem",
                color: "var(--primary-foreground)",
                paddingBottom: "0.2rem"
              }}
            >
              {district.name}
              {district.cities && district.cities.length > 0 && (
                <span style={{ fontSize: "0.7em", opacity: 0.8 }}>▼</span>
              )}
            </Link>

            {hoveredDistrict === district.id && district.cities && district.cities.length > 0 && (
              <div 
                className="animate-fade-in"
                style={{
                  position: "absolute",
                  top: "100%",
                  left: "50%",
                  transform: "translateX(-50%)",
                  paddingTop: "0.5rem",
                  zIndex: 100
                }}
              >
                <div style={{
                  backgroundColor: "var(--card)",
                  color: "var(--foreground)",
                  border: "1px solid var(--border)",
                  borderRadius: "var(--radius)",
                  boxShadow: "var(--shadow-md)",
                  padding: "0.5rem 0",
                  minWidth: "150px",
                  display: "flex",
                  flexDirection: "column",
                  maxHeight: "185px",
                  overflowY: "auto"
                }}>
                  {district.cities.map(city => (
                    <Link
                      key={city.id}
                      href={`/search?city=${encodeURIComponent(city.name)}`}
                      className="dropdown-item"
                      style={{ padding: "0.5rem 1rem" }}
                    >
                      {city.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        ))}
        
        <Link 
          href="/search"
          style={{
            display: "flex",
            alignItems: "center",
            fontWeight: "500",
            fontSize: "0.95rem",
            color: "var(--primary-foreground)",
          }}
        >
          All Cities
        </Link>
      </div>
    </div>
  );
}
