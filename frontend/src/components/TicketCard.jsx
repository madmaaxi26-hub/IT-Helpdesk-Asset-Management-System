
/**
 * TicketCard.jsx — Modern dark ticket card with priority accent.
 */
import { PRIORITY_CONFIG, STATUS_CONFIG, timeAgo } from "../utils";

export default function TicketCard({ ticket, onClick }) {
  const priority =
    PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.Medium;
  const status =
    STATUS_CONFIG[ticket.status] || STATUS_CONFIG["Open"];

  const statusStyles = {
    Open: "bg-blue-500/10 text-blue-300 ring-blue-500/30",
    "In Progress": "bg-sky-500/10 text-sky-300 ring-sky-500/30",
    Closed: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
  };

  const priorityStyles = {
    Critical: "bg-red-500/10 text-red-300 ring-red-500/30",
    High: "bg-orange-500/10 text-orange-300 ring-orange-500/30",
    Medium: "bg-amber-500/10 text-amber-300 ring-amber-500/30",
    Low: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/30",
  };

  const statusClass =
    statusStyles[ticket.status] || status.badge;

  const priorityClass =
    priorityStyles[ticket.priority] || priority.badge;

  return (
    <article
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick?.();
        }
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open ticket ${ticket.ticket_id}: ${ticket.subject}`}
      className={`
        bg-[#111827] border border-[#263449] rounded-xl p-4
        cursor-pointer border-l-4 ${priority.border}
        hover:bg-[#172235] hover:border-sky-500/50
        hover:shadow-lg hover:shadow-sky-950/20 hover:-translate-y-0.5
        transition-all duration-200 group
        focus:outline-none focus:ring-2 focus:ring-sky-500/50
      `}
    >
      <div className="flex items-start justify-between gap-4">
        {/* Ticket details */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="ticket-id text-xs font-medium text-slate-400">
              {ticket.ticket_id}
            </span>

            <Badge className={statusClass}>
              {ticket.status}
            </Badge>

            <Badge className={priorityClass}>
              {ticket.priority}
            </Badge>
          </div>

          <p className="font-semibold text-slate-100 text-sm leading-snug truncate group-hover:text-sky-300 transition-colors">
            {ticket.subject}
          </p>

          <p className="text-slate-400 text-xs mt-2 truncate">
            {ticket.employee_name}
            <span className="text-slate-600 mx-1.5">·</span>
            {ticket.employee_email}
          </p>
        </div>

        {/* Time and assignment */}
        <div className="flex flex-col items-end gap-2 flex-shrink-0 text-right">
          <span className="text-xs text-slate-400">
            {timeAgo(ticket.created_at)}
          </span>

          {ticket.assigned_to ? (
            <span className="text-[10px] bg-[#0B1220] border border-[#334155] rounded-full px-2 py-1 text-slate-300 truncate max-w-28">
              {ticket.assigned_to.split("@")[0]}
            </span>
          ) : (
            <span className="text-[10px] bg-red-500/10 border border-red-500/20 rounded-full px-2 py-1 text-red-300 font-medium">
              Unassigned
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function Badge({ children, className = "" }) {
  return (
    <span
      className={`inline-flex items-center text-[10px] font-semibold px-2 py-1 rounded-full ring-1 ring-inset ${className}`}
    >
      {children}
    </span>
  );
}
