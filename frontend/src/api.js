
/**
 * api.js — All API calls to the FastAPI backend in one place.
 */

const BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

// Shared fetch wrapper — handles errors consistently
async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Unknown error" }));
    throw new Error(err.detail || `HTTP ${res.status}`);
  }

  if (res.status === 204) return null;

  return res.json();
}

// --- Tickets ---
export const api = {
  listTickets: (params = {}) => {
    const q = new URLSearchParams();

    if (params.status) q.set("status", params.status);
    if (params.priority) q.set("priority", params.priority);
    if (params.search) q.set("search", params.search);

    const qs = q.toString() ? `?${q}` : "";
    return request(`/api/tickets${qs}`);
  },

  getTicket: (ticketId) => request(`/api/tickets/${ticketId}`),

  createTicket: (data) => request("/api/tickets", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  updateTicket: (ticketId, data) => request(`/api/tickets/${ticketId}`, {
    method: "PATCH",
    body: JSON.stringify(data),
  }),

  deleteTicket: (ticketId) => request(`/api/tickets/${ticketId}`, {
    method: "DELETE",
  }),

  addNote: (ticketId, data) => request(`/api/tickets/${ticketId}/notes`, {
    method: "POST",
    body: JSON.stringify(data),
  }),

  // --- Hardware Assets ---

  listHardwareAssets: (search = "") => {
    const q = search ? `?search=${encodeURIComponent(search)}` : "";
    return request(`/api/hardware-assets${q}`);
  },

  createHardwareAsset: (data) => request("/api/hardware-assets", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  updateHardwareAsset: (assetId, data) =>
    request(`/api/hardware-assets/${assetId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteHardwareAsset: (assetId) =>
    request(`/api/hardware-assets/${assetId}`, {
      method: "DELETE",
    }),

  // --- Employees ---

  listEmployees: (search = "") => {
    const q = search ? `?search=${encodeURIComponent(search)}` : "";
    return request(`/api/employees${q}`);
  },

  createEmployee: (data) => request("/api/employees", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  updateEmployee: (employeeId, data) =>
    request(`/api/employees/${employeeId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteEmployee: (employeeId) =>
    request(`/api/employees/${employeeId}`, {
      method: "DELETE",
    }),

  // --- Network Info ---

  listNetworkInfo: (search = "") => {
    const q = search ? `?search=${encodeURIComponent(search)}` : "";
    return request(`/api/network-info${q}`);
  },

  createNetworkInfo: (data) => request("/api/network-info", {
    method: "POST",
    body: JSON.stringify(data),
  }),

  updateNetworkInfo: (netId, data) =>
    request(`/api/network-info/${netId}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  deleteNetworkInfo: (netId) =>
    request(`/api/network-info/${netId}`, {
      method: "DELETE",
    }),
};
