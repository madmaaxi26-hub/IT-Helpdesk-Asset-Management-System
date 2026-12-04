/**
 * utils.js — Shared helper functions and constants used across components.
 */

// Priority config — color, label, border used on ticket cards
export const PRIORITY_CONFIG = {
  Critical: { border: "border-red-500",   badge: "bg-red-50 text-red-700 ring-red-200",   dot: "bg-red-500"   },
  High:     { border: "border-orange-400", badge: "bg-orange-50 text-orange-700 ring-orange-200", dot: "bg-orange-400" },
  Medium:   { border: "border-yellow-400", badge: "bg-yellow-50 text-yellow-700 ring-yellow-200", dot: "bg-yellow-400" },
  Low:      { border: "border-green-400",  badge: "bg-green-50 text-green-700 ring-green-200",  dot: "bg-green-400"  },
};

// Status config
export const STATUS_CONFIG = {
  "Open":        { badge: "bg-cyan-50 text-cyan-700 ring-cyan-200" },
  "In Progress": { badge: "bg-blue-50 text-blue-700 ring-blue-200" },
  "Closed":      { badge: "bg-gray-100 text-gray-600 ring-gray-200" },
};

// Format "2024-01-15T10:30:00" → "Jan 15, 2024 · 10:30 AM"
export function formatDate(iso) {
  if (!iso) return "—";
  const normalized = iso.endsWith("Z") ? iso : iso + "Z";
  return new Date(normalized).toLocaleString("en-IN", {
    day:    "numeric",
    month:  "short",
    year:   "numeric",
    hour:   "2-digit",
    minute: "2-digit",
  });
}

// Format relative time: "2 hours ago", "just now"
export function timeAgo(iso) {
  if (!iso) return "";
  // Append 'Z' if missing — tells the browser this timestamp is UTC, not local time
  const normalized = iso.endsWith("Z") ? iso : iso + "Z";
  const diff = Date.now() - new Date(normalized).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins < 1)   return "just now";
  if (mins < 60)  return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  return `${days}d ago`;
}
