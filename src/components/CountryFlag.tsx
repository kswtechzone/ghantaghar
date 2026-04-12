"use client";

import { useState, useEffect } from "react";

function getFlagEmoji(countryCode: string) {
  if (!countryCode) return "";
  const codePoints = countryCode
    .toUpperCase()
    .split('')
    .map(char => 127397 + char.charCodeAt(0));
  return String.fromCodePoint(...codePoints);
}

export default function CountryFlag({ countryCode }: { countryCode?: string }) {
  const [flag, setFlag] = useState<string>("🇳🇵"); // Default to Nepal flag

  useEffect(() => {
    if (countryCode) {
      setFlag(getFlagEmoji(countryCode));
      return;
    }

    fetch("/api/geo")
      .then(res => res.json())
      .then(data => {
        if (data.country_code && data.country_code !== "NP") {
          setFlag(getFlagEmoji(data.country_code));
        } else if (data.country_code === "NP") {
          // If server says NP (fallback for local), try client-side for better accuracy on localhost
          fetch("https://ipapi.co/json/")
            .then(res => res.json())
            .then(clientData => {
              if (clientData.country_code) {
                setFlag(getFlagEmoji(clientData.country_code));
              }
            }).catch(() => {
              setFlag(getFlagEmoji("NP"));
            });
        }
      })
      .catch(_err => {
        setFlag(getFlagEmoji("NP"));
      });
  }, [countryCode]);

  return (
    <div style={{ 
      fontSize: "1.5rem", 
      display: "flex", 
      alignItems: "center",
      filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.2))",
      padding: "0 0.5rem"
    }} title="Your Location">
      {flag}
    </div>
  );
}
