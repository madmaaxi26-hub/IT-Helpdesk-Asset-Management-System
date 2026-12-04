
/**
 * StatsBar.jsx — Dark dashboard summary cards.
 */
export default function StatsBar({ tickets }) {
  const total = tickets.length;
  const open = tickets.filter((t) => t.status === "Open").length;
  const inProgress = tickets.filter(
    (t) => t.status === "In Progress"
  ).length;
  const closed = tickets.filter((t) => t.status === "Closed").length;
  const critical = tickets.filter(
    (t) => t.priority === "Critical"
  ).length;

  const stats = [
    {
      label: "Total Tickets",
      value: total,
      accent: "text-sky-400",
      icon: "▤",
    },
    {
      label: "Open",
      value: open,
      accent: "text-amber-400",
      icon: "◷",
    },
    {
      label: "In Progress",
      value: inProgress,
      accent: "text-blue-400",
      icon: "↻",
    },
    {
      label: "Closed",
      value: closed,
      accent: "text-emerald-400",
      icon: "✓",
    },
    {
      label: "Critical",
      value: critical,
      accent: "text-red-400",
      icon: "!",
      critical: true,
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-5 gap-3 mb-6">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5
            transition-all duration-200 hover:-translate-y-0.5
            ${
              stat.critical && critical > 0
                ? "bg-red-950/25 border-red-900/70 hover:border-red-700"
                : "bg-[#111827] border-[#263449] hover:border-sky-500/60"
            }`}
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs sm:text-sm font-medium text-slate-400">
              {stat.label}
            </p>

            <span
              className={`flex h-8 w-8 shrink-0 items-center justify-center
                rounded-lg text-sm font-bold
                ${
                  stat.critical && critical > 0
                    ? "bg-red-500/10 text-red-400"
                    : "bg-sky-500/10 text-sky-400"
                }`}
              aria-hidden="true"
            >
              {stat.icon}
            </span>
          </div>

          <p className={`mt-4 text-3xl font-bold tracking-tight ${stat.accent}`}>
            {stat.value}
          </p>

          <div
            className={`absolute bottom-0 left-0 h-0.5 w-full
              ${
                stat.critical && critical > 0
                  ? "bg-red-500/70"
                  : "bg-sky-500/40"
              }`}
          />
        </div>
      ))}
    </div>
  );
}
