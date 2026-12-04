
/**
 * NetworkInfo.jsx — Network Information Management Page
 * Module 4: Device Name + IP Address + MAC Address
 */

import { useState, useEffect, useCallback } from "react";
import { api } from "../api";

export default function NetworkInfo() {
  const [networkList, setNetworkList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("add");
  const [selectedDevice, setSelectedDevice] = useState(null);

  const [deviceName, setDeviceName] = useState("");
  const [ipAddress, setIpAddress] = useState("");
  const [macAddress, setMacAddress] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  // FETCH NETWORK INFORMATION
  const fetchNetworkInfo = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.listNetworkInfo(search);
      setNetworkList(data);
    } catch (err) {
      setError(err.message || "Failed to load network information");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(fetchNetworkInfo, 300);
    return () => clearTimeout(timer);
  }, [fetchNetworkInfo]);

  // OPEN ADD MODAL
  const openAddModal = () => {
    setModalMode("add");
    setSelectedDevice(null);
    setDeviceName("");
    setIpAddress("");
    setMacAddress("");
    setFormError("");
    setShowModal(true);
  };

  // OPEN EDIT MODAL
  const openEditModal = (device) => {
    setModalMode("edit");
    setSelectedDevice(device);

    setDeviceName(device.device_name || "");
    setIpAddress(device.ip_address || "");
    setMacAddress(device.mac_address || "");

    setFormError("");
    setShowModal(true);
  };

  // OPEN VIEW MODAL
  const openViewModal = (device) => {
    setModalMode("view");
    setSelectedDevice(device);
    setShowModal(true);
  };

  // CLOSE MODAL
  const closeModal = () => {
    if (submitting) return;
    setShowModal(false);
    setSelectedDevice(null);
    setFormError("");
  };

  // ADD OR UPDATE DEVICE
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !deviceName.trim() ||
      !ipAddress.trim() ||
      !macAddress.trim()
    ) {
      setFormError("All fields are required.");
      return;
    }

    setSubmitting(true);
    setFormError("");

    const payload = {
      device_name: deviceName.trim(),
      ip_address: ipAddress.trim(),
      mac_address: macAddress.trim(),
    };

    try {
      if (modalMode === "add") {
        await api.createNetworkInfo(payload);
      } else {
        await api.updateNetworkInfo(selectedDevice.net_id, payload);
      }

      setShowModal(false);
      setSelectedDevice(null);

      await fetchNetworkInfo();
    } catch (err) {
      setFormError(err.message || "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  // DELETE DEVICE
  const handleDelete = async (device) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${device.device_name} (${device.net_id})?`
    );

    if (!confirmed) return;

    try {
      await api.deleteNetworkInfo(device.net_id);
      await fetchNetworkInfo();
    } catch (err) {
      alert("Failed to delete network record: " + err.message);
    }
  };

  const totalDevices = networkList.length;

  return (
    <div className="flex-1 min-h-screen overflow-auto bg-[#080d18] text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center text-xl">
                🌐
              </div>

              <div>
                <h1 className="text-2xl font-bold text-white">
                  Network Information
                </h1>

                <p className="text-sm text-slate-400 mt-1">
                  Module 4 — Manage your network devices and addresses
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={openAddModal}
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-blue-900/20"
          >
            <span className="text-lg">+</span>
            Add Network Device
          </button>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">

          <div className="bg-[#111b2d] border border-slate-800 rounded-2xl p-5">
            <div className="flex justify-between items-center">
              <p className="text-sm text-slate-400">Total Devices</p>
              <span className="text-xl">🖥️</span>
            </div>

            <h2 className="text-3xl font-bold text-white mt-3">
              {totalDevices}
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Registered network devices
            </p>
          </div>

          <div className="bg-[#111b2d] border border-slate-800 rounded-2xl p-5">
            <div className="flex justify-between items-center">
              <p className="text-sm text-slate-400">Network Records</p>
              <span className="text-xl">📡</span>
            </div>

            <h2 className="text-3xl font-bold text-cyan-400 mt-3">
              {totalDevices}
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              IP and MAC mappings
            </p>
          </div>

          <div className="bg-[#111b2d] border border-slate-800 rounded-2xl p-5">
            <div className="flex justify-between items-center">
              <p className="text-sm text-slate-400">System Status</p>
              <span className="text-xl">🟢</span>
            </div>

            <h2 className="text-3xl font-bold text-emerald-400 mt-3">
              Active
            </h2>

            <p className="text-xs text-slate-500 mt-1">
              Network information service
            </p>
          </div>

        </div>

        {/* SEARCH */}
        <div className="bg-[#111b2d] border border-slate-800 rounded-xl p-3 mb-5 flex items-center gap-3">
          <span className="text-slate-400 text-lg">⌕</span>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Device Name, IP Address, MAC Address..."
            className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-slate-500"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="text-slate-400 hover:text-white px-2"
            >
              ✕
            </button>
          )}
        </div>

        {/* TABLE */}
        <div className="bg-[#111b2d] border border-slate-800 rounded-2xl overflow-hidden">

          <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
            <div>
              <h2 className="font-semibold text-white">
                Network Devices
              </h2>

              <p className="text-xs text-slate-500 mt-1">
                Manage registered network records
              </p>
            </div>

            <span className="text-xs bg-blue-500/10 text-blue-400 border border-blue-500/20 px-3 py-1.5 rounded-lg">
              {totalDevices} Records
            </span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-400 text-sm">
              Loading network information...
            </div>
          ) : error ? (
            <div className="p-8 text-center">
              <p className="text-red-400 text-sm">{error}</p>

              <button
                onClick={fetchNetworkInfo}
                className="mt-4 px-4 py-2 bg-blue-600 rounded-lg text-sm text-white"
              >
                Retry
              </button>
            </div>
          ) : networkList.length === 0 ? (
            <div className="p-12 text-center">
              <div className="text-4xl mb-3">🌐</div>

              <h3 className="font-semibold text-white">
                No Network Devices Found
              </h3>

              <p className="text-sm text-slate-500 mt-2">
                Add a new network device to get started.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[850px]">

                <thead className="bg-[#0b1424] text-slate-400 text-xs uppercase">
                  <tr>
                    <th className="px-5 py-4">Record ID</th>
                    <th className="px-5 py-4">Device Name</th>
                    <th className="px-5 py-4">IP Address</th>
                    <th className="px-5 py-4">MAC Address</th>
                    <th className="px-5 py-4 text-center">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {networkList.map((net) => (
                    <tr
                      key={net.net_id}
                      className="hover:bg-blue-500/5 transition"
                    >
                      <td className="px-5 py-4 font-mono text-cyan-400 font-semibold">
                        {net.net_id}
                      </td>

                      <td className="px-5 py-4 font-medium text-white">
                        {net.device_name}
                      </td>

                      <td className="px-5 py-4 font-mono text-blue-300">
                        {net.ip_address}
                      </td>

                      <td className="px-5 py-4 font-mono text-xs text-slate-400">
                        {net.mac_address}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-center items-center gap-2">

                          <button
                            onClick={() => openViewModal(net)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-cyan-300 bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20"
                          >
                            View
                          </button>

                          <button
                            onClick={() => openEditModal(net)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(net)}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20"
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
        </div>

        {/* ADD / EDIT / VIEW MODAL */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">

            <div className="bg-[#111b2d] border border-slate-700 rounded-2xl w-full max-w-lg shadow-2xl">

              {/* MODAL HEADER */}
              <div className="flex justify-between items-center px-6 py-5 border-b border-slate-800">

                <div>
                  <h3 className="text-lg font-bold text-white">
                    {modalMode === "add"
                      ? "Add Network Device"
                      : modalMode === "edit"
                      ? "Edit Network Device"
                      : "Network Device Details"}
                  </h3>

                  <p className="text-xs text-slate-400 mt-1">
                    {modalMode === "add"
                      ? "Register a new device"
                      : modalMode === "edit"
                      ? "Update device information"
                      : "Complete network device information"}
                  </p>
                </div>

                <button
                  onClick={closeModal}
                  className="text-slate-400 hover:text-white text-xl"
                >
                  ✕
                </button>

              </div>

              {/* MODAL CONTENT */}
              {modalMode === "view" ? (

                <div className="p-6 space-y-5">

                  {[
                    ["Record ID", selectedDevice?.net_id],
                    ["Device Name", selectedDevice?.device_name],
                    ["IP Address", selectedDevice?.ip_address],
                    ["MAC Address", selectedDevice?.mac_address],
                    [
                      "Created At",
                      selectedDevice?.created_at
                        ? new Date(selectedDevice.created_at).toLocaleString()
                        : "Not available",
                    ],
                  ].map(([label, value]) => (
                    <div
                      key={label}
                      className="bg-[#0b1424] border border-slate-800 rounded-xl p-4"
                    >
                      <p className="text-xs text-slate-500 mb-1">
                        {label}
                      </p>

                      <p className="text-sm font-medium text-white break-all">
                        {value || "Not available"}
                      </p>
                    </div>
                  ))}

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={closeModal}
                      className="px-5 py-2.5 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-sm"
                    >
                      Close
                    </button>
                  </div>

                </div>

              ) : (

                <form onSubmit={handleSubmit} className="p-6 space-y-5">

                  {formError && (
                    <div className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm p-3 rounded-xl">
                      {formError}
                    </div>
                  )}

                  {modalMode === "edit" && (
                    <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-3">
                      <p className="text-xs text-blue-300">
                        Record ID: {selectedDevice?.net_id}
                      </p>
                    </div>
                  )}

                  {/* DEVICE NAME */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                      Device Name *
                    </label>

                    <input
                      type="text"
                      required
                      value={deviceName}
                      onChange={(e) => setDeviceName(e.target.value)}
                      placeholder="e.g. LAPTOP-IT-01"
                      className="w-full bg-[#0b1424] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* IP ADDRESS */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                      IP Address *
                    </label>

                    <input
                      type="text"
                      required
                      value={ipAddress}
                      onChange={(e) => setIpAddress(e.target.value)}
                      placeholder="e.g. 192.168.1.105"
                      className="w-full bg-[#0b1424] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* MAC ADDRESS */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                      MAC Address *
                    </label>

                    <input
                      type="text"
                      required
                      value={macAddress}
                      onChange={(e) => setMacAddress(e.target.value)}
                      placeholder="e.g. 00:1B:44:11:3A:B7"
                      className="w-full bg-[#0b1424] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* BUTTONS */}
                  <div className="flex justify-end gap-3 pt-2">

                    <button
                      type="button"
                      onClick={closeModal}
                      disabled={submitting}
                      className="px-5 py-2.5 rounded-xl text-sm text-slate-300 hover:bg-slate-800"
                    >
                      Cancel
                    </button>

                    <button
                      type="submit"
                      disabled={submitting}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold"
                    >
                      {submitting
                        ? "Saving..."
                        : modalMode === "add"
                        ? "Save Device"
                        : "Update Device"}
                    </button>

                  </div>

                </form>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
}
