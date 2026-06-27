import React from "react";

export default function DirhamSymbol({ className = "" }) {
  return (
    <svg
      viewBox="0 0 18 20"
      width="1em"
      height="1.1em"
      fill="currentColor"
      className={`inline-block align-middle ${className}`}
      aria-label="Dirham"
    >
      {/* D shape */}
      <path d="M2 1 h5 q8 0 8 9 q0 9 -8 9 h-5 z M5 4 v12 h2 q5.5 0 5.5 -6 q0 -6 -5.5 -6 z" />
      {/* Two horizontal lines */}
      <line x1="0" y1="7.5" x2="14" y2="7.5" stroke="currentColor" strokeWidth="1.6" />
      <line x1="0" y1="11" x2="14" y2="11" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}