
import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import TicketList from "./pages/TicketList";
import NewTicket from "./pages/NewTicket";
import TicketDetail from "./pages/TicketDetail";
import HardwareAssets from "./pages/HardwareAssets";
import Employees from "./pages/Employees";
import NetworkInfo from "./pages/NetworkInfo";

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [ticketCount, setTicketCount] = useState(0);

  function openTicket(id) {
    setSelectedTicket(id);
    setPage("detail");
  }

  function goToList() {
    setPage("tickets");
    setSelectedTicket(null);
  }

  return (
    <div className="flex flex-col lg:flex-row h-screen bg-surface overflow-hidden">

      <Sidebar
        activePage={page === "detail" ? "tickets" : page}
        onNavigate={(p) => {
          setPage(p);
          setSelectedTicket(null);
        }}
        ticketCount={ticketCount}
      />

      <main className="flex-1 min-w-0 w-full flex flex-col overflow-hidden">

        {page === "dashboard" && (
          <Dashboard
            onNavigate={setPage}
            onSelectTicket={openTicket}
            onNewTicket={() => setPage("new")}
          />
        )}

        {page === "tickets" && (
          <TicketList
            onSelectTicket={openTicket}
            onNewTicket={() => setPage("new")}
          />
        )}

        {page === "new" && (
          <NewTicket
            onCreated={goToList}
            onCancel={goToList}
          />
        )}

        {page === "detail" && selectedTicket && (
          <TicketDetail
            ticketId={selectedTicket}
            onBack={goToList}
          />
        )}

        {page === "hardware" && <HardwareAssets />}
        {page === "employees" && <Employees />}
        {page === "network" && <NetworkInfo />}

      </main>
    </div>
  );
}
