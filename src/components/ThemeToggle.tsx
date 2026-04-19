"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);

  useEffect(() => {
    // On mount, read the current theme from the HTML tag (which was set by our blocking script)
    const currentTheme = document.documentElement.getAttribute("data-theme") as "light" | "dark";
    setTheme(currentTheme || "light");
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.setAttribute("data-theme", newTheme);
    localStorage.setItem("theme", newTheme);
  };

  // Prevent hydration mismatch by only rendering once we have the theme
  if (!theme) return <div style={{ width: "40px" }} />;

  return (
    <button
      onClick={toggleTheme}
      className="btn"
      aria-label="Toggle Theme"
      style={{
        padding: "0.5rem",
        backgroundColor: "rgba(255,255,255,0.2)",
        color: "white",
        borderRadius: "50%",
        width: "38px",
        height: "38px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        border: "none",
        cursor: "pointer",
        fontSize: "1.2rem"
      }}
    >
      {theme === "light" ? "🌙" : "☀️"}
    </button>
  );
}
