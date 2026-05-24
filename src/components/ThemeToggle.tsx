"use client";
import { useTheme } from "./ThemeProvider";

export default function ThemeToggle() {
  const { resolved, setTheme } = useTheme();

  return (
    <button
      onClick={() => setTheme(resolved === "dark" ? "light" : "dark")}
      title={resolved === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      style={{
        width: 36, height: 36, borderRadius: "50%",
        background: "var(--bg-tertiary)",
        border: "0.5px solid var(--border)",
        cursor: "pointer",
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 16, flexShrink: 0,
        transition: "background 0.15s",
      }}
    >
      {resolved === "dark" ? "☀️" : "🌙"}
    </button>
  );
}