
import { useState } from "react";

const NAV_HELPDESK = [
  { id: "dashboard", label: "Dashboard", icon: DashboardIcon },
  { id: "tickets", label: "All Tickets", icon: TicketsIcon },
  { id: "new", label: "New Ticket", icon: PlusIcon },
];

const NAV_ASSETS = [
  { id: "hardware", label: "Hardware Assets", icon: ComputerIcon },
  { id: "employees", label: "Employees", icon: UserGroupIcon },
  { id: "network", label: "Network Info", icon: NetworkIcon },
];

export default function Sidebar({ activePage, onNavigate, ticketCount }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderNavItems = (items) =>
    items.map(({ id, label, icon: Icon }) => {
      const active = activePage === id;

      return (
        <button
          key={id}
          type="button"
          onClick={() => {
            onNavigate(id);
            setMobileOpen(false);
          }}
          aria-current={active ? "page" : undefined}
          className={`w-full flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium text-left transition-colors ${
            active
              ? "bg-cyan-500/15 text-cyan-400"
              : "text-white/60 hover:text-white hover:bg-white/5"
          }`}
        >
          <Icon active={active} />
          <span>{label}</span>

          {id === "tickets" && ticketCount > 0 && (
            <span className="ml-auto text-[10px] font-mono px-2 py-1 rounded bg-white/10 text-white/70">
              {ticketCount}
            </span>
          )}
        </button>
      );
    });

  return (
    <>
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-50 flex items-center justify-between bg-[#080D18] px-4 py-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center">
            <span className="text-white text-xs font-bold">IT</span>
          </div>

          <span className="text-white font-semibold text-sm">
            IT Helpdesk
          </span>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((previous) => !previous)}
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileOpen}
          className="flex items-center justify-center w-10 h-10 rounded-lg border border-white/10 text-white hover:bg-white/10"
        >
          {mobileOpen ? <XIcon /> : <MenuIcon />}
        </button>
      </header>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden fixed inset-0 z-40 bg-black/60"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          w-72 max-w-[85vw]
          bg-[#080D18]
          border-r border-white/10
          flex flex-col
          transition-transform duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:max-w-none
          lg:translate-x-0 lg:flex-shrink-0
        `}
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-cyan-500 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">IT</span>
            </div>

            <div>
              <p className="text-white font-semibold text-sm">
                IT Desk & Assets
              </p>
              <p className="text-white/40 text-[11px]">
                Management System
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-5 space-y-7 overflow-y-auto">
          <div>
            <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest px-3 mb-3">
              Helpdesk
            </p>
            <div className="space-y-1">
              {renderNavItems(NAV_HELPDESK)}
            </div>
          </div>

          <div>
            <p className="text-white/30 text-[10px] font-semibold uppercase tracking-widest px-3 mb-3">
              Asset & IT Management
            </p>
            <div className="space-y-1">
              {renderNavItems(NAV_ASSETS)}
            </div>
          </div>
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-white/10">
          <p className="text-white/50 text-xs font-medium">
            IT Helpdesk System
          </p>
          <p className="text-white/30 text-[10px] mt-1">
            Fresher IT Executive Edition
          </p>
        </div>
      </aside>
    </>
  );
}

function DashboardIcon({ active }) {
  return (
    <svg className={`w-5 h-5 flex-shrink-0 ${active ? "text-cyan-400" : "text-white/40"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <rect x="3" y="3" width="8" height="8" rx="1.5" strokeWidth="1.8" />
      <rect x="13" y="3" width="8" height="5" rx="1.5" strokeWidth="1.8" />
      <rect x="13" y="10" width="8" height="11" rx="1.5" strokeWidth="1.8" />
      <rect x="3" y="13" width="8" height="8" rx="1.5" strokeWidth="1.8" />
    </svg>
  );
}

function TicketsIcon({ active }) {
  return (
    <svg className={`w-5 h-5 flex-shrink-0 ${active ? "text-cyan-400" : "text-white/40"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 012 2h2a2 2 0 012-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  );
}

function PlusIcon({ active }) {
  return (
    <svg className={`w-5 h-5 flex-shrink-0 ${active ? "text-cyan-400" : "text-white/40"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M12 4v16m8-8H4" />
    </svg>
  );
}

function ComputerIcon({ active }) {
  return (
    <svg className={`w-5 h-5 flex-shrink-0 ${active ? "text-cyan-400" : "text-white/40"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  );
}

function UserGroupIcon({ active }) {
  return (
    <svg className={`w-5 h-5 flex-shrink-0 ${active ? "text-cyan-400" : "text-white/40"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
  );
}

function NetworkIcon({ active }) {
  return (
    <svg className={`w-5 h-5 flex-shrink-0 ${active ? "text-cyan-400" : "text-white/40"}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
    </svg>
  );
}

function MenuIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
