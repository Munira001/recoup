"use client";

import { useEffect, useState } from "react";

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);

  function toggle() {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try { localStorage.setItem("recoup-theme", next ? "dark" : "light"); } catch {}
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className={`theme-switch relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-[3px] transition-colors duration-300 ${className}`}
    >
      <span className="theme-knob h-[22px] w-[22px] rounded-full transition-transform duration-300 ease-[cubic-bezier(0.3,1.4,0.5,1)]" />
    </button>
  );
}
