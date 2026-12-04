
import { useState, useEffect, useCallback } from "react";
import { api } from "../api";

export default function Dashboard({ onNavigate, onSelectTicket, onNewTicket }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const data = await api.listTickets();
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || "Could not load dashboard data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const countStatus = (status) =>
    tickets.filter((ticket) => ticket.status === status).length;

  const countPriority = (priority) =>
    tickets.filter((ticket) => ticket.priority === priority).length;

  const stats = [
    {
      label: "Total Tickets",
      value: tickets.length,
      icon: "▤",
      color: "text-sky-400",
      bg: "bg-sky-500/10",
      border: "border-sky-500/20",
    },
    {
      label: "Open Tickets",
      value: countStatus("Open"),
      icon: "◷",
      color: "text-amber-400",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
    {
      label: "In Progress",
      value: countStatus("In Progress"),
      icon: "↻",
      color: "text-blue-400",
      bg: "bg-blue-500/10",
      border: "border-blue-500/20",
    },
    {
      label: "Closed Tickets",
      value: countStatus("Closed"),
      icon: "✓",
      color: "text-emerald-400",
      bg: "bg-emerald-500/10",
      border: "border-emerald-500/20",
    },
  ];

  const priorities = [
    { label: "Critical", color: "bg-red-500", text: "text-red-400" },
    { label: "High", color: "bg-orange-500", text: "text-orange-400" },
    { label: "Medium", color: "bg-amber-400", text: "text-amber-400" },
    { label: "Low", color: "bg-emerald-500", text: "text-emerald-400" },
  ];

  const recentTickets = [...tickets].slice(-5).reverse();

  const getTicketTitle = (ticket) =>
    ticket.subject || ticket.title || ticket.description || "Untitled Ticket";

  const getTicketId = (ticket) =>
    ticket.ticket_id || ticket.id;

  const getStatusStyle = (status) => {
    if (status === "Open") return "bg-amber-500/10 text-amber-400";
    if (status === "In Progress") return "bg-blue-500/10 text-blue-400";
    if (status === "Closed") return "bg-emerald-500/10 text-emerald-400";
    return "bg-slate-500/10 text-slate-400";
  };

  return (
    <div className="flex-1 overflow-auto bg-[#080D18] text-slate-100">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-sky-400 mb-2">
              IT SERVICE MANAGEMENT
            </p>
            <h1 className="text-3xl font-bold text-white">
              Dashboard
            </h1>
            <p className="text-sm text-slate-400 mt-2">
              Overview of your IT Helpdesk operations
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={fetchDashboard}
              className="rounded-xl border border-[#263449] px-4 py-3 text-sm text-slate-300 hover:bg-[#111827] transition-colors"
            >
              ↻ Refresh
            </button>

            <button
              onClick={onNewTicket}
              className="rounded-xl bg-sky-500 hover:bg-sky-400 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors"
            >
              + New Ticket
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-900 bg-red-950/30 p-4">
            <p className="text-sm text-red-300">{error}</p>
            <button
              onClick={fetchDashboard}
              className="mt-2 text-sm text-red-400 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-32 rounded-2xl bg-[#111827] border border-[#263449] animate-pulse"
              />
            ))}
          </div>
        ) : (
          <>
            {/* Statistics */}
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
              {stats.map((stat) => (
                <div
                  key={stat.label}
                  className={`rounded-2xl border ${stat.border} bg-[#111827] p-5 hover:-translate-y-1 transition-transform`}
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-400">{stat.label}</p>
                    <div className={`w-10 h-10 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center text-xl`}>
                      {stat.icon}
                    </div>
                  </div>
                  <h2 className={`text-3xl font-bold mt-5 ${stat.color}`}>
                    {stat.value}
                  </h2>
                </div>
              ))}
            </div>

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">

              {/* Priority Overview */}
              <div className="lg:col-span-1 bg-[#111827] border border-[#263449] rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-white mb-1">
                  Priority Overview
                </h2>
                <p className="text-xs text-slate-500 mb-6">
                  Tickets grouped by priority
                </p>

                <div className="space-y-6">
                  {priorities.map((priority) => {
                    const count = countPriority(priority.label);
                    const percentage = tickets.length
                      ? (count / tickets.length) * 100
                      : 0;

                    return (
                      <div key={priority.label}>
                        <div className="flex justify-between mb-2">
                          <span className={`text-sm font-medium ${priority.text}`}>
                            {priority.label}
                          </span>
                          <span className="text-sm text-slate-300">
                            {count}
                          </span>
                        </div>

                        <div className="h-2 rounded-full bg-[#263449] overflow-hidden">
                          <div
                            className={`h-full rounded-full ${priority.color}`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Status Overview */}
              <div className="lg:col-span-2 bg-[#111827] border border-[#263449] rounded-2xl p-6">
                <h2 className="text-lg font-semibold text-white mb-1">
                  Ticket Status Overview
                </h2>
                <p className="text-xs text-slate-500 mb-6">
                  Current ticket progress
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    {
                      label: "Open",
                      count: countStatus("Open"),
                      color: "text-amber-400",
                      bg: "bg-amber-500/10",
                    },
                    {
                      label: "In Progress",
                      count: countStatus("In Progress"),
                      color: "text-blue-400",
                      bg: "bg-blue-500/10",
                    },
                    {
                      label: "Closed",
                      count: countStatus("Closed"),
                      color: "text-emerald-400",
                      bg: "bg-emerald-500/10",
                    },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className={`${item.bg} rounded-xl p-5 text-center`}
                    >
                      <p className={`text-3xl font-bold ${item.color}`}>
                        {item.count}
                      </p>
                      <p className="text-sm text-slate-400 mt-2">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-7">
                  <div className="flex justify-between text-xs text-slate-400 mb-2">
                    <span>Closed tickets</span>
                    <span>
                      {tickets.length
                        ? Math.round((countStatus("Closed") / tickets.length) * 100)
                        : 0}%
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#263449] overflow-hidden">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{
                        width: `${
                          tickets.length
                            ? (countStatus("Closed") / tickets.length) * 100
                            : 0
                        }%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Tickets */}
            <div className="bg-[#111827] border border-[#263449] rounded-2xl overflow-hidden">
              <div className="flex items-center justify-between p-6 border-b border-[#263449]">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    Recent Tickets
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Latest 5 tickets
                  </p>
                </div>

                <button
                  onClick={() => onNavigate("tickets")}
                  className="text-sm text-sky-400 hover:text-sky-300 font-medium"
                >
                  View All →
                </button>
              </div>

              {recentTickets.length === 0 ? (
                <div className="p-10 text-center">
                  <p className="text-slate-400 text-sm">
                    No tickets available yet.
                  </p>
                  <button
                    onClick={onNewTicket}
                    className="mt-3 text-sm text-sky-400 hover:text-sky-300"
                  >
                    Create your first ticket →
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#263449]">
                  {recentTickets.map((ticket, index) => (
                    <button
                      key={getTicketId(ticket) || index}
                      onClick={() => onSelectTicket(getTicketId(ticket))}
                      className="w-full text-left p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-white/[0.03] transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white truncate">
                          {getTicketTitle(ticket)}
                        </p>
                        <p className="text-xs text-slate-500 mt-1">
                          Ticket #{getTicketId(ticket) ?? "—"} · {ticket.priority || "Normal"} Priority
                        </p>
                      </div>

                      <span className={`text-xs font-medium px-3 py-1.5 rounded-full self-start sm:self-auto ${getStatusStyle(ticket.status)}`}>
                        {ticket.status || "Unknown"}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <p className="text-center text-xs text-slate-600 mt-8 pb-4">
          IT Helpdesk & Asset Management System
        </p>
      </div>
    </div>
  );
}
