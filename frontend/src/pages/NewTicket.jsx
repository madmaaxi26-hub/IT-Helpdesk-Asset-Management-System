
/**
 * NewTicket.jsx — Dark themed support ticket form.
 * Preserves existing validation and API functionality.
 */
import { useState } from "react";
import { api } from "../api";

const EMPTY = {
  employee_name: "",
  employee_email: "",
  subject: "",
  description: "",
  priority: "Medium",
  assigned_to: "",
};

export default function NewTicket({ onCreated, onCancel }) {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [created, setCreated] = useState(null);

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    setErrors((er) => ({ ...er, [field]: null }));
    setApiError(null);
  };

  function validate() {
    const e = {};

    if (!form.employee_name.trim()) {
      e.employee_name = "Name is required";
    }

    if (!form.employee_email.trim()) {
      e.employee_email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(form.employee_email)) {
      e.employee_email = "Enter a valid email";
    }

    if (!form.subject.trim()) {
      e.subject = "Subject is required";
    }

    if (!form.description.trim()) {
      e.description = "Description is required";
    }

    return e;
  }

  async function handleSubmit() {
    const validationErrors = validate();

    if (Object.keys(validationErrors).length) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setApiError(null);

    try {
      const payload = { ...form };

      if (!payload.assigned_to.trim()) {
        delete payload.assigned_to;
      }

      const result = await api.createTicket(payload);
      setCreated(result);
    } catch (err) {
      setApiError(err.message || "Unable to create ticket. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Success screen
  if (created) {
    return (
      <div className="flex-1 min-h-full flex items-center justify-center p-6 sm:p-8 bg-[#080D18]">
        <div className="w-full max-w-md rounded-2xl border border-[#263449] bg-[#111827] p-8 sm:p-10 text-center shadow-2xl shadow-black/20">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/20 bg-emerald-400/10">
            <svg
              className="h-8 w-8 text-emerald-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400">
            Successfully Submitted
          </p>

          <h2 className="mb-2 text-2xl font-bold text-white">
            Ticket Created!
          </h2>

          <p className="mb-2 font-mono text-sm font-semibold text-sky-400">
            {created.ticket_id}
          </p>

          <p className="mb-8 text-sm leading-6 text-slate-400">
            Your support ticket has been saved successfully and is ready for the support team.
          </p>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <button
              onClick={() => {
                setForm(EMPTY);
                setErrors({});
                setApiError(null);
                setCreated(null);
              }}
              className="rounded-xl border border-[#334155] px-4 py-2.5 text-sm font-semibold text-slate-300 transition hover:border-sky-400/50 hover:bg-[#1A2638] hover:text-white"
            >
              Create Another
            </button>

            <button
              onClick={onCreated}
              className="rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-[#07111F] transition hover:bg-sky-400"
            >
              View All Tickets
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto bg-[#080D18] text-slate-200">
      <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">

        {/* Header */}
        <div className="mb-7 flex items-start gap-3 sm:mb-8">
          <button
            type="button"
            onClick={onCancel}
            aria-label="Go back"
            className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#263449] bg-[#111827] text-slate-400 transition hover:border-sky-400/50 hover:bg-[#172338] hover:text-sky-400"
          >
            <svg
              className="h-5 w-5"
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
          </button>

          <div>
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.2em] text-sky-400">
              IT Service Management
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Create New Ticket
            </h1>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Submit an IT issue or service request to the support team.
            </p>
          </div>
        </div>

        {/* Form card */}
        <div className="overflow-hidden rounded-2xl border border-[#263449] bg-[#111827] shadow-xl shadow-black/10">

          {/* Requester information */}
          <section className="border-b border-[#263449] px-5 py-6 sm:px-7">
            <SectionHeading
              number="01"
              title="Requester Information"
              subtitle="Tell us who needs technical assistance."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Employee Name"
                error={errors.employee_name}
                required
              >
                <input
                  value={form.employee_name}
                  onChange={set("employee_name")}
                  placeholder="e.g. Priya Sharma"
                  autoComplete="name"
                  className={input(errors.employee_name)}
                />
              </Field>

              <Field
                label="Employee Email"
                error={errors.employee_email}
                required
              >
                <input
                  value={form.employee_email}
                  onChange={set("employee_email")}
                  placeholder="name@company.com"
                  type="email"
                  autoComplete="email"
                  className={input(errors.employee_email)}
                />
              </Field>
            </div>
          </section>

          {/* Ticket details */}
          <section className="border-b border-[#263449] px-5 py-6 sm:px-7">
            <SectionHeading
              number="02"
              title="Ticket Details"
              subtitle="Describe the problem clearly so it can be resolved faster."
            />

            <div className="space-y-5">
              <Field label="Subject" error={errors.subject} required>
                <input
                  value={form.subject}
                  onChange={set("subject")}
                  placeholder="e.g. Unable to connect to office Wi-Fi"
                  className={input(errors.subject)}
                />
              </Field>

              <Field
                label="Description"
                error={errors.description}
                required
              >
                <textarea
                  value={form.description}
                  onChange={set("description")}
                  placeholder="Explain what happened, what you expected, and any troubleshooting steps already tried..."
                  rows={5}
                  className={`${input(errors.description)} resize-y`}
                />
                <p className="mt-2 text-xs leading-5 text-slate-500">
                  Include any relevant error messages or steps to reproduce the issue.
                </p>
              </Field>
            </div>
          </section>

          {/* Ticket settings */}
          <section className="px-5 py-6 sm:px-7">
            <SectionHeading
              number="03"
              title="Assignment & Priority"
              subtitle="Set the urgency and optionally assign a support agent."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Priority">
                <select
                  value={form.priority}
                  onChange={set("priority")}
                  className={input()}
                >
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Critical">Critical</option>
                </select>
              </Field>

              <Field label="Assign To (Optional)">
                <input
                  value={form.assigned_to}
                  onChange={set("assigned_to")}
                  placeholder="agent@company.com"
                  className={input()}
                />
              </Field>
            </div>
          </section>

          {/* Footer actions */}
          <div className="flex flex-col gap-4 border-t border-[#263449] bg-[#0D1422] px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7">
            <p className="text-xs leading-5 text-slate-500">
              <span className="text-rose-400">*</span> Required fields must be completed.
            </p>

            <div className="flex flex-col-reverse gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="rounded-xl border border-[#334155] px-5 py-2.5 text-sm font-semibold text-slate-300 transition hover:bg-[#1A2638] hover:text-white disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleSubmit}
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-sky-500 px-5 py-2.5 text-sm font-bold text-[#07111F] transition hover:bg-sky-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading && (
                  <svg
                    className="h-4 w-4 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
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
                )}
                {loading ? "Creating Ticket..." : "Create Ticket"}
              </button>
            </div>

            {apiError && (
              <p
                role="alert"
                className="text-sm leading-5 text-rose-400 sm:basis-full"
              >
                {apiError}
              </p>
            )}
          </div>
        </div>

        <p className="mt-5 text-center text-xs text-slate-600">
          IT Helpdesk & Asset Management System
        </p>
      </div>
    </div>
  );
}

function SectionHeading({ number, title, subtitle }) {
  return (
    <div className="mb-5 flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/10 font-mono text-xs font-bold text-sky-400">
        {number}
      </div>
      <div>
        <h2 className="text-sm font-bold text-white sm:text-base">
          {title}
        </h2>
        <p className="mt-1 text-xs leading-5 text-slate-500 sm:text-sm">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

function Field({ label, error, required, children }) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-xs font-semibold text-slate-300">
        {label}
        {required && <span className="ml-1 text-rose-400">*</span>}
      </label>

      {children}

      {error && (
        <p role="alert" className="mt-2 text-xs text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

function input(error) {
  return `w-full rounded-xl border px-3.5 py-3 text-sm text-slate-100 outline-none transition placeholder:text-slate-600
    focus:border-sky-400 focus:ring-2 focus:ring-sky-400/15
    ${error
      ? "border-rose-500/60 bg-rose-500/5"
      : "border-[#334155] bg-[#0B1220] hover:border-[#475569]"
    }`;
}
