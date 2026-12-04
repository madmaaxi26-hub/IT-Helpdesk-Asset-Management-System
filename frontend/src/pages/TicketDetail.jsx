
/**
 * TicketDetail.jsx — Dark themed ticket details and management.
 * Preserves ticket updates, internal notes, deletion and API calls.
 */
import { useState, useEffect } from "react";
import { api } from "../api";
import { PRIORITY_CONFIG, STATUS_CONFIG, formatDate, timeAgo } from "../utils";

export default function TicketDetail({ ticketId, onBack }) {
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [noteBy, setNoteBy] = useState("");
  const [addingNote, setAddingNote] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmDel, setConfirmDel] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editStatus, setEditStatus] = useState("");
  const [editPriority, setEditPriority] = useState("");
  const [editAssigned, setEditAssigned] = useState("");

  async function load() {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getTicket(ticketId);
      setTicket(data);
      setEditStatus(data.status);
      setEditPriority(data.priority);
      setEditAssigned(data.assigned_to || "");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [ticketId]);

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await api.deleteTicket(ticketId);
      onBack();
    } catch (e) {
      showToast(e.message, "error");
      setDeleting(false);
      setConfirmDel(false);
    }
  }

  async function handleUpdate() {
    const changed = {};

    if (editStatus !== ticket.status) changed.status = editStatus;
    if (editPriority !== ticket.priority) changed.priority = editPriority;
    if (editAssigned !== (ticket.assigned_to || "")) {
      changed.assigned_to = editAssigned || null;
    }

    if (!Object.keys(changed).length) {
      showToast("No changes to save", "info");
      return;
    }

    setUpdating(true);
    try {
      await api.updateTicket(ticketId, changed);
      await load();
      showToast("Ticket updated successfully");
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setUpdating(false);
    }
  }

  async function handleAddNote() {
    if (!noteText.trim()) return;

    setAddingNote(true);
    try {
      await api.addNote(ticketId, {
        note_text: noteText.trim(),
        created_by: noteBy.trim() || null,
      });
      setNoteText("");
      setNoteBy("");
      await load();
      showToast("Note added");
    } catch (e) {
      showToast(e.message, "error");
    } finally {
      setAddingNote(false);
    }
  }

  if (loading) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#080D18]">
        <div className="flex items-center gap-3 text-sm text-slate-400">
          <Spinner />
          Loading ticket...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center bg-[#080D18] p-8">
        <div className="rounded-2xl border border-rose-400/20 bg-[#111827] p-8 text-center">
          <p className="mb-4 text-sm text-rose-400">{error}</p>
          <button onClick={onBack} className={secondaryButton}>
            ← Back to tickets
          </button>
        </div>
      </div>
    );
  }

  if (!ticket) return null;

  const priority =
    PRIORITY_CONFIG[ticket.priority] || PRIORITY_CONFIG.Medium;
  const status =
    STATUS_CONFIG[ticket.status] || STATUS_CONFIG["Open"];
  const notes = ticket.notes || [];

  return (
    <div className="relative flex-1 overflow-auto bg-[#080D18] text-slate-200">
      {/* Toast notification */}
      {toast && (
        <div
          role="status"
          className={`fixed right-4 top-4 z-[60] flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-semibold shadow-2xl ${
            toast.type === "error"
              ? "border-rose-400/30 bg-[#28131B] text-rose-300"
              : toast.type === "info"
                ? "border-sky-400/30 bg-[#102034] text-sky-300"
                : "border-emerald-400/30 bg-[#10271F] text-emerald-300"
          }`}
        >
          <span>{toast.type === "error" ? "!" : "✓"}</span>
          {toast.msg}
        </div>
      )}

      {/* Delete confirmation modal */}
      {confirmDel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 px-4 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-[#334155] bg-[#111827] p-6 shadow-2xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-rose-400/20 bg-rose-400/10">
              <svg
                className="h-6 w-6 text-rose-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </div>

            <h3 className="mb-2 text-center text-lg font-bold text-white">
              Delete this ticket?
            </h3>
            <p className="mb-6 text-center text-sm leading-6 text-slate-400">
              Ticket{" "}
              <span className="font-mono font-semibold text-sky-400">
                {ticketId}
              </span>{" "}
              and all its notes will be permanently deleted. This cannot be
              undone.
            </p>

            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDel(false)}
                disabled={deleting}
                className={`flex-1 ${secondaryButton} disabled:opacity-50`}
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-rose-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-rose-400 disabled:opacity-50"
              >
                {deleting && <Spinner />}
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
        {/* Header */}
        <div>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-sm font-medium text-slate-400 transition hover:text-sky-400"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
              All Tickets
            </button>

            <button
              onClick={() => setConfirmDel(true)}
              className="flex items-center gap-2 rounded-xl border border-rose-400/25 px-3 py-2 text-xs font-semibold text-rose-400 transition hover:border-rose-400/60 hover:bg-rose-400/10"
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
              Delete Ticket
            </button>
          </div>

          <div
            className={`overflow-hidden rounded-2xl border border-[#263449] border-l-4 bg-[#111827] ${priority.border}`}
          >
            <div className="p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <p className="mb-2 text-xs font-bold uppercase tracking-[0.18em] text-sky-400">
                    Ticket Details
                  </p>

                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span className="rounded-lg border border-[#334155] bg-[#0B1220] px-2.5 py-1 font-mono text-xs font-semibold text-slate-300">
                      {ticket.ticket_id}
                    </span>
                    <Badge className={status.badge}>{ticket.status}</Badge>
                    <Badge className={priority.badge}>
                      {ticket.priority} Priority
                    </Badge>
                  </div>

                  <h1 className="break-words text-xl font-bold leading-snug text-white sm:text-2xl">
                    {ticket.subject}
                  </h1>
                </div>

                <div className="rounded-xl border border-[#263449] bg-[#0B1220] px-3 py-2 text-left sm:text-right">
                  <p className="text-xs text-slate-500">Created</p>
                  <p className="mt-1 text-sm font-semibold text-slate-200">
                    {timeAgo(ticket.created_at)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatDate(ticket.created_at)}
                  </p>
                </div>
              </div>

              {/* Requester information */}
              <div className="mt-6 grid gap-4 border-t border-[#263449] pt-5 sm:grid-cols-2">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/10 text-sm font-bold text-sky-400">
                    {(ticket.employee_name || "?")[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Requested By</p>
                    <p className="mt-1 truncate text-sm font-semibold text-white">
                      {ticket.employee_name}
                    </p>
                    <p className="mt-1 break-all text-xs text-slate-400">
                      {ticket.employee_email}
                    </p>
                  </div>
                </div>

                <div className="flex min-w-0 items-center gap-3 sm:justify-end">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#334155] bg-[#0B1220] text-slate-400">
                    <svg
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1.8}
                        d="M16 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2m16 0v-2a4 4 0 00-3-3.87M14 3.13a4 4 0 010 7.75M10 7a4 4 0 11-8 0 4 4 0 018 0z"
                      />
                    </svg>
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Assigned To</p>
                    <p className="mt-1 break-all text-sm font-semibold text-white">
                      {ticket.assigned_to || "Unassigned"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className="mt-6 rounded-xl border border-[#263449] bg-[#0B1220] p-4 sm:p-5">
                <p className="mb-3 text-xs font-bold uppercase tracking-[0.16em] text-sky-400">
                  Issue Description
                </p>
                <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-300">
                  {ticket.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Update ticket */}
        <section className="rounded-2xl border border-[#263449] bg-[#111827] p-5 sm:p-7">
          <SectionHeading
            number="01"
            title="Update Ticket"
            subtitle="Change the current status, priority or assigned agent."
          />

          <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Status">
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value)}
                className={fieldClass}
              >
                <option value="Open">Open</option>
                <option value="In Progress">In Progress</option>
                <option value="Closed">Closed</option>
              </select>
            </Field>

            <Field label="Priority">
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value)}
                className={fieldClass}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </Field>

            <Field label="Assigned To">
              <input
                value={editAssigned}
                onChange={(e) => setEditAssigned(e.target.value)}
                placeholder="agent@company.com"
                className={fieldClass}
              />
            </Field>
          </div>

          <div className="flex justify-end border-t border-[#263449] pt-4">
            <button
              onClick={handleUpdate}
              disabled={updating}
              className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-[#07111F] transition hover:bg-sky-400 disabled:opacity-50"
            >
              {updating && <Spinner />}
              {updating ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </section>

        {/* Internal notes */}
        <section className="rounded-2xl border border-[#263449] bg-[#111827] p-5 sm:p-7">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <SectionHeading
              number="02"
              title="Internal Notes"
              subtitle="Keep useful updates for the IT support team."
            />

            <span className="rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs font-semibold text-sky-400">
              {notes.length} {notes.length === 1 ? "note" : "notes"}
            </span>
          </div>

          {/* Existing notes */}
          {notes.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#334155] bg-[#0B1220] px-4 py-8 text-center">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-[#172338] text-slate-400">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.8}
                    d="M8 10h8M8 14h5m-8 6l-2 1 1-4a8 8 0 111.5 1.5L5 20z"
                  />
                </svg>
              </div>
              <p className="text-sm font-semibold text-slate-300">
                No internal notes yet
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Add a note below to record troubleshooting or progress.
              </p>
            </div>
          ) : (
            <div className="mb-6 space-y-3">
              {notes.map((note) => (
                <div key={note.id} className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/10 text-xs font-bold text-sky-400">
                    {(note.created_by || "?")[0].toUpperCase()}
                  </div>

                  <div className="min-w-0 flex-1 rounded-xl border border-[#263449] bg-[#0B1220] p-4">
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-slate-200">
                        {note.created_by || "System"}
                      </span>
                      <span className="text-xs text-slate-500">
                        {timeAgo(note.created_at)}
                      </span>
                    </div>
                    <p className="whitespace-pre-wrap break-words text-sm leading-6 text-slate-300">
                      {note.note_text}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add note form */}
          <div className="space-y-4 border-t border-[#263449] pt-5">
            <p className="text-sm font-semibold text-white">Add a Note</p>

            <Field label="Your Name or Email (Optional)">
              <input
                value={noteBy}
                onChange={(e) => setNoteBy(e.target.value)}
                placeholder="IT executive name or email"
                className={fieldClass}
              />
            </Field>

            <Field label="Note" required>
              <textarea
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Record troubleshooting steps, findings or progress..."
                rows={4}
                className={`${fieldClass} resize-y`}
              />
            </Field>

            <div className="flex justify-end">
              <button
                onClick={handleAddNote}
                disabled={addingNote || !noteText.trim()}
                className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-[#07111F] transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {addingNote && <Spinner />}
                {addingNote ? "Adding Note..." : "Add Note"}
              </button>
            </div>
          </div>
        </section>

        {/* Metadata */}
        <section className="rounded-2xl border border-[#263449] bg-[#111827] p-5 sm:px-6">
          <p className="mb-4 text-xs font-bold uppercase tracking-[0.16em] text-slate-500">
            Ticket Information
          </p>

          <div className="grid gap-4 sm:grid-cols-3">
            <Metadata label="Created" value={formatDate(ticket.created_at)} />
            <Metadata label="Last Updated" value={formatDate(ticket.updated_at)} />
            <Metadata label="Ticket ID" value={ticket.ticket_id} mono />
          </div>
        </section>

        <p className="pb-2 text-center text-xs text-slate-600">
          IT Helpdesk & Asset Management System
        </p>
      </div>
    </div>
  );
}

const fieldClass =
  "w-full rounded-xl border border-[#334155] bg-[#0B1220] px-3.5 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600 hover:border-[#475569] focus:border-sky-400 focus:ring-2 focus:ring-sky-400/15";

const secondaryButton =
  "rounded-xl border border-[#334155] px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-sky-400/50 hover:bg-[#172338] hover:text-white";

function Spinner() {
  return (
    <svg
      className="h-4 w-4 shrink-0 animate-spin"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v8z"
      />
    </svg>
  );
}

function SectionHeading({ number, title, subtitle }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/10 font-mono text-xs font-bold text-sky-400">
        {number}
      </div>
      <div>
        <h2 className="text-sm font-bold text-white sm:text-base">{title}</h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">{subtitle}</p>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-xs font-semibold text-slate-300">
        {label}
        {required && <span className="ml-1 text-rose-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function Badge({ children, className }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${className}`}
    >
      {children}
    </span>
  );
}

function Metadata({ label, value, mono = false }) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 text-xs text-slate-500">{label}</p>
      <p
        className={`break-words text-sm font-medium text-slate-200 ${
          mono ? "font-mono text-sky-400" : ""
        }`}
      >
        {value || "—"}
      </p>
    </div>
  );
}
