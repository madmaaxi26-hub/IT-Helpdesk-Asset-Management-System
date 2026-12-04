
/**
 * TicketList.jsx — Modern dark IT helpdesk dashboard.
 */
import { useState, useEffect, useCallback, useRef } from "react";
import { api } from "../api";
import TicketCard from "../components/TicketCard";
import StatsBar from "../components/StatsBar";

export default function TicketList({ onSelectTicket, onNewTicket }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const debounceRef = useRef(null);

  const fetchTickets = useCallback(async (params) => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.listTickets(params);
      setTickets(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchTickets({ search, status, priority });
    }, 300);

    return () => clearTimeout(debounceRef.current);
  }, [search, status, priority, fetchTickets]);

  const clearFilters = () => {
    setSearch("");
    setStatus("");
    setPriority("");
  };

  const hasFilters = search || status || priority;

  const inputClass =
    "w-full bg-[#0B1220] border border-[#263449] rounded-xl " +
    "px-4 py-3 text-sm text-slate-100 placeholder:text-slate-500 " +
    "focus:outline-none focus:ring-2 focus:ring-sky-500/50 " +
    "focus:border-sky-500 transition-colors";

  return (
    <div className="flex-1 overflow-auto bg-[#080D18] text-slate-100">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8">

        {/* Page heading */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-400 mb-2">
              IT SERVICE MANAGEMENT
            </p>
            <h1 className="text-3xl font-bold tracking-tight text-white">
              All Tickets
            </h1>
            <p className="text-sm text-slate-400 mt-2">
              {loading
                ? "Loading tickets..."
                : `${tickets.length} ticket${tickets.length !== 1 ? "s" : ""} found`}
            </p>
          </div>

          <button
            onClick={onNewTicket}
            className="inline-flex items-center justify-center gap-2 rounded-xl
              bg-sky-500 hover:bg-sky-400 text-slate-950 font-semibold
              text-sm px-5 py-3 transition-colors shadow-lg shadow-sky-950/30"
          >
            <span className="text-lg leading-none">+</span>
            New Ticket
          </button>
        </div>

        {/* Ticket statistics */}
        {!loading && !error && (
          <div className="mb-7">
            <StatsBar tickets={tickets} />
          </div>
        )}

        {/* Search and filters */}
        <div className="bg-[#111827] border border-[#263449] rounded-2xl p-4 mb-6">
          <div className="flex flex-col lg:flex-row gap-3">
            <div className="relative flex-1">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>

              <input
                type="text"
                aria-label="Search tickets"
                placeholder="Search by employee name, email or subject..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={`${inputClass} pl-10`}
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  ×
                </button>
              )}
            </div>

            <select
              aria-label="Filter by status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className={`${inputClass} lg:w-44 cursor-pointer`}
            >
              <option value="">All Statuses</option>
              <option>Open</option>
              <option>In Progress</option>
              <option>Closed</option>
            </select>

            <select
              aria-label="Filter by priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className={`${inputClass} lg:w-44 cursor-pointer`}
            >
              <option value="">All Priorities</option>
              <option>Critical</option>
              <option>High</option>
              <option>Medium</option>
              <option>Low</option>
            </select>

            {hasFilters && (
              <button
                onClick={clearFilters}
                className="rounded-xl border border-[#334155] px-4 py-3
                  text-sm text-slate-300 hover:bg-[#1E293B] hover:text-white
                  transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Loading state */}
        {loading && (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="bg-[#111827] border border-[#263449] rounded-2xl p-5 animate-pulse"
              >
                <div className="h-3 bg-slate-700 rounded w-24 mb-3" />
                <div className="h-4 bg-slate-700 rounded w-2/3 mb-3" />
                <div className="h-3 bg-slate-800 rounded w-1/3" />
              </div>
            ))}
          </div>
        )}

        {/* Error state */}
        {error && (
          <div className="bg-red-950/30 border border-red-900 rounded-2xl p-6">
            <p className="text-red-300 font-semibold text-sm">
              Could not load tickets
            </p>
            <p className="text-red-200/70 text-xs mt-2">{error}</p>
            <button
              onClick={() => fetchTickets({ search, status, priority })}
              className="mt-4 rounded-lg bg-red-900/50 px-4 py-2 text-sm text-red-200 hover:bg-red-900"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !error && tickets.length === 0 && (
          <div className="bg-[#111827] border border-[#263449] rounded-2xl p-12 text-center">
            <div className="w-14 h-14 bg-sky-500/10 border border-sky-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4 text-sky-400 text-2xl">
              +
            </div>
            <p className="font-semibold text-white text-base">
              {hasFilters ? "No tickets match your filters" : "No tickets yet"}
            </p>
            <p className="text-slate-400 text-sm mt-2">
              {hasFilters
                ? "Try adjusting your search or filters."
                : "Create the first ticket to get started."}
            </p>

            {hasFilters ? (
              <button
                onClick={clearFilters}
                className="mt-4 text-sm text-sky-400 hover:text-sky-300 font-medium"
              >
                Clear filters
              </button>
            ) : (
              <button
                onClick={onNewTicket}
                className="mt-4 text-sm text-sky-400 hover:text-sky-300 font-medium"
              >
                Create a ticket →
              </button>
            )}
          </div>
        )}

        {/* Ticket list */}
        {!loading && !error && tickets.length > 0 && (
          <div className="space-y-3">
            {tickets.map((ticket) => (
              <TicketCard
                key={ticket.ticket_id}
                ticket={ticket}
                onClick={() => onSelectTicket(ticket.ticket_id)}
              />
            ))}
          </div>
        )}

        <p className="text-center text-xs text-slate-600 mt-8 pb-4">
          IT Helpdesk Management · Ticket Overview
        </p>
      </div>
    </div>
  );
}
