
import { useState, useEffect, useCallback } from "react";
import { api } from "../api";

export default function HardwareAssets() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  // Add modal
  const [showAddModal, setShowAddModal] = useState(false);
  const [deviceType, setDeviceType] = useState("Laptop");
  const [assignedEmployee, setAssignedEmployee] = useState("");

  // Edit modal
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAsset, setEditingAsset] = useState(null);
  const [editDeviceType, setEditDeviceType] = useState("Laptop");
  const [editAssignedEmployee, setEditAssignedEmployee] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // Fetch hardware assets
  const fetchAssets = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await api.listHardwareAssets(search);
      setAssets(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchAssets();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchAssets]);

  // Add new hardware asset
  const handleAddAsset = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      await api.createHardwareAsset({
        device_type: deviceType,
        assigned_employee: assignedEmployee.trim() || null,
      });

      setAssignedEmployee("");
      setDeviceType("Laptop");
      setShowAddModal(false);

      await fetchAssets();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Open Edit Modal and fill existing details
  const handleOpenEdit = (asset) => {
    setEditingAsset(asset);
    setEditDeviceType(asset.device_type);
    setEditAssignedEmployee(asset.assigned_employee || "");
    setFormError("");
    setShowEditModal(true);
  };

  // Update hardware asset
  const handleUpdateAsset = async (e) => {
    e.preventDefault();

    if (!editingAsset) return;

    setFormError("");
    setSubmitting(true);

    try {
      await api.updateHardwareAsset(editingAsset.asset_id, {
        device_type: editDeviceType,
        assigned_employee: editAssignedEmployee.trim() || null,
      });

      setShowEditModal(false);
      setEditingAsset(null);

      await fetchAssets();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  // Delete asset
  const handleDeleteAsset = async (assetId) => {
    if (!window.confirm(`Are you sure you want to delete asset ${assetId}?`)) {
      return;
    }

    try {
      await api.deleteHardwareAsset(assetId);
      await fetchAssets();
    } catch (err) {
      alert("Failed to delete asset: " + err.message);
    }
  };

  // Statistics
  const total = assets.length;
  const laptops = assets.filter((a) => a.device_type === "Laptop").length;
  const desktops = assets.filter((a) => a.device_type === "Desktop").length;
  const printers = assets.filter((a) => a.device_type === "Printer").length;

  const statCards = [
    {
      label: "Total Assets",
      value: total,
      icon: "▦",
      color: "text-slate-100",
      accent: "bg-slate-400/10",
    },
    {
      label: "Laptops",
      value: laptops,
      icon: "💻",
      color: "text-cyan-300",
      accent: "bg-cyan-400/10",
    },
    {
      label: "Desktops",
      value: desktops,
      icon: "🖥️",
      color: "text-blue-300",
      accent: "bg-blue-400/10",
    },
    {
      label: "Printers",
      value: printers,
      icon: "🖨️",
      color: "text-violet-300",
      accent: "bg-violet-400/10",
    },
  ];

  const closeAddModal = () => {
    if (submitting) return;
    setShowAddModal(false);
    setFormError("");
  };

  const closeEditModal = () => {
    if (submitting) return;
    setShowEditModal(false);
    setEditingAsset(null);
    setFormError("");
  };

  return (
    <div className="flex-1 min-w-0 overflow-auto bg-[#080D18] text-slate-200">
      <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">

        {/* HEADER */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.22em] text-cyan-400">
              Asset & IT Management / Module 02
            </p>

            <h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/20 bg-cyan-400/10 text-xl">
                🖥️
              </span>
              Hardware Assets
            </h1>

            <p className="mt-2 text-sm text-slate-400">
              Track company laptops, desktops, and printers in one place.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setFormError("");
              setDeviceType("Laptop");
              setAssignedEmployee("");
              setShowAddModal(true);
            }}
            style={{
              backgroundColor: "#06b6d4",
              color: "#020617",
              border: "1px solid #22d3ee",
            }}
            className="inline-flex items-center justify-center gap-2 self-start rounded-xl px-5 py-3 text-sm font-bold shadow-lg shadow-cyan-950/30 transition hover:brightness-110 sm:self-auto"
          >
            <span className="text-xl">+</span>
            Add Hardware Asset
          </button>
        </div>

        {/* STATISTICS */}
        <div className="mb-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
          {statCards.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-slate-800 bg-[#111827] p-4 shadow-sm transition hover:border-slate-700"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-400">
                    {stat.label}
                  </p>
                  <p className={`mt-2 text-3xl font-bold ${stat.color}`}>
                    {stat.value}
                  </p>
                </div>

                <span className={`flex h-10 w-10 items-center justify-center rounded-xl text-lg ${stat.accent}`}>
                  {stat.icon}
                </span>
              </div>

              <div className="mt-4 h-1 overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full ${
                    stat.label === "Laptops"
                      ? "bg-cyan-400"
                      : stat.label === "Desktops"
                      ? "bg-blue-400"
                      : stat.label === "Printers"
                      ? "bg-violet-400"
                      : "bg-slate-500"
                  }`}
                  style={{
                    width: total
                      ? `${Math.max(8, (stat.value / total) * 100)}%`
                      : "0%",
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* ASSET INVENTORY */}
        <section className="overflow-hidden rounded-2xl border border-slate-800 bg-[#0D1422] shadow-xl">

          {/* SEARCH */}
          <div className="flex flex-col gap-3 border-b border-slate-800 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Asset Inventory
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Search and manage registered hardware.
              </p>
            </div>

            <div className="relative w-full sm:max-w-sm">
              <input
                type="text"
                placeholder="Search ID, device type, or employee..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-4 py-2.5 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-cyan-400"
                aria-label="Search hardware assets"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                >
                  ×
                </button>
              )}
            </div>
          </div>

          {/* LOADING */}
          {loading ? (
            <div className="flex items-center justify-center gap-3 p-12 text-sm text-slate-400">
              <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-700 border-t-cyan-400" />
              Loading hardware assets...
            </div>
          ) : error ? (
            <div className="m-4 rounded-xl border border-red-500/20 bg-red-500/10 p-5 text-sm text-red-300">
              <p className="font-semibold">Failed to load assets</p>
              <p className="mt-1">{error}</p>
              <button
                type="button"
                onClick={fetchAssets}
                className="mt-3 rounded-lg border border-red-400/30 px-3 py-1.5 text-xs font-semibold"
              >
                Try again
              </button>
            </div>
          ) : assets.length === 0 ? (
            <div className="px-5 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 text-2xl">
                📦
              </div>
              <p className="mt-4 text-sm font-semibold text-white">
                No hardware assets found
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {search
                  ? "Try another search term, or clear your search."
                  : "Add your first hardware asset to begin tracking."}
              </p>
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="mt-4 text-xs font-semibold text-cyan-300"
                >
                  Clear search
                </button>
              )}
            </div>
          ) : (
            /* ASSET TABLE */
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead className="border-b border-slate-800 bg-[#111827] text-[10px] font-bold uppercase tracking-[0.12em] text-slate-400">
                  <tr>
                    <th className="px-5 py-4">Asset ID</th>
                    <th className="px-5 py-4">Device Type</th>
                    <th className="px-5 py-4">Assigned Employee</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800/80">
                  {assets.map((asset) => (
                    <tr
                      key={asset.asset_id}
                      className="transition-colors hover:bg-cyan-400/[0.035]"
                    >
                      <td className="whitespace-nowrap px-5 py-4 font-mono text-xs font-semibold text-cyan-300">
                        {asset.asset_id}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${
                            asset.device_type === "Laptop"
                              ? "border-cyan-400/20 bg-cyan-400/10 text-cyan-200"
                              : asset.device_type === "Desktop"
                              ? "border-blue-400/20 bg-blue-400/10 text-blue-200"
                              : "border-violet-400/20 bg-violet-400/10 text-violet-200"
                          }`}
                        >
                          {asset.device_type === "Laptop" && "💻"}
                          {asset.device_type === "Desktop" && "🖥️"}
                          {asset.device_type === "Printer" && "🖨️"}
                          {asset.device_type}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {asset.assigned_employee ? (
                          <span className="font-medium text-slate-200">
                            {asset.assigned_employee}
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-md border border-amber-400/20 bg-amber-400/5 px-2 py-1 text-xs italic text-amber-200/80">
                            Unassigned
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(asset)}
                            className="rounded-lg border border-cyan-500/30 px-3 py-1.5 text-xs font-semibold text-cyan-300 transition hover:bg-cyan-500/10"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteAsset(asset.asset_id)}
                            className="rounded-lg border border-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-300 transition hover:border-red-400/40 hover:bg-red-500/10"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* INVENTORY FOOTER */}
          <div className="flex flex-col gap-1 border-t border-slate-800 px-5 py-3 text-[11px] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>Inventory overview</span>
            <span>
              {assets.length} {assets.length === 1 ? "asset" : "assets"} shown
              {search ? " for current search" : ""}
            </span>
          </div>
        </section>
      </div>

      {/* ADD ASSET MODAL */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeAddModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-asset-title"
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400">
                  Inventory
                </p>
                <h3 id="add-asset-title" className="mt-1 text-xl font-bold text-white">
                  Add Hardware Asset
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Register a new company device.
                </p>
              </div>

              <button
                type="button"
                onClick={closeAddModal}
                disabled={submitting}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div role="alert" className="mb-4 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleAddAsset} className="space-y-5">
              <div>
                <label htmlFor="device-type" className="mb-2 block text-xs font-semibold text-slate-300">
                  Device Type *
                </label>
                <select
                  id="device-type"
                  value={deviceType}
                  onChange={(e) => setDeviceType(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-3 py-3 text-sm text-slate-100 outline-none focus:border-cyan-400"
                >
                  <option value="Laptop">Laptop 💻</option>
                  <option value="Desktop">Desktop 🖥️</option>
                  <option value="Printer">Printer 🖨️</option>
                </select>
              </div>

              <div>
                <label htmlFor="assigned-employee" className="mb-2 block text-xs font-semibold text-slate-300">
                  Assigned Employee (optional)
                </label>
                <input
                  id="assigned-employee"
                  type="text"
                  placeholder="e.g. Priya Sharma"
                  value={assignedEmployee}
                  onChange={(e) => setAssignedEmployee(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-3 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-cyan-400"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeAddModal}
                  disabled={submitting}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: "#06b6d4", color: "#020617" }}
                  className="rounded-xl px-4 py-2.5 text-sm font-bold hover:brightness-110 disabled:opacity-60"
                >
                  {submitting ? "Adding asset..." : "Save Asset"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT ASSET MODAL */}
      {showEditModal && editingAsset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeEditModal();
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-asset-title"
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6 shadow-2xl"
          >
            <div className="mb-6 flex items-start justify-between">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-cyan-400">
                  Inventory / Edit
                </p>
                <h3 id="edit-asset-title" className="mt-1 text-xl font-bold text-white">
                  Edit Hardware Asset
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Update the details of {editingAsset.asset_id}.
                </p>
              </div>

              <button
                type="button"
                onClick={closeEditModal}
                disabled={submitting}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                ✕
              </button>
            </div>

            {formError && (
              <div role="alert" className="mb-4 rounded-xl border border-red-500/25 bg-red-500/10 p-3 text-sm text-red-300">
                {formError}
              </div>
            )}

            <form onSubmit={handleUpdateAsset} className="space-y-5">
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-300">
                  Asset ID
                </label>
                <input
                  type="text"
                  value={editingAsset.asset_id}
                  readOnly
                  className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-3 py-3 text-sm text-cyan-300 outline-none"
                />
              </div>

              <div>
                <label htmlFor="edit-device-type" className="mb-2 block text-xs font-semibold text-slate-300">
                  Device Type *
                </label>
                <select
                  id="edit-device-type"
                  value={editDeviceType}
                  onChange={(e) => setEditDeviceType(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-3 py-3 text-sm text-slate-100 outline-none focus:border-cyan-400"
                >
                  <option value="Laptop">Laptop 💻</option>
                  <option value="Desktop">Desktop 🖥️</option>
                  <option value="Printer">Printer 🖨️</option>
                </select>
              </div>

              <div>
                <label htmlFor="edit-assigned-employee" className="mb-2 block text-xs font-semibold text-slate-300">
                  Assigned Employee (optional)
                </label>
                <input
                  id="edit-assigned-employee"
                  type="text"
                  placeholder="e.g. Priya Sharma"
                  value={editAssignedEmployee}
                  onChange={(e) => setEditAssignedEmployee(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-[#080D18] px-3 py-3 text-sm text-slate-100 outline-none placeholder:text-slate-500 focus:border-cyan-400"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-800 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={submitting}
                  className="rounded-xl border border-slate-700 px-4 py-2.5 text-sm font-semibold text-slate-300 hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  style={{ backgroundColor: "#06b6d4", color: "#020617" }}
                  className="rounded-xl px-4 py-2.5 text-sm font-bold hover:brightness-110 disabled:opacity-60"
                >
                  {submitting ? "Saving changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
