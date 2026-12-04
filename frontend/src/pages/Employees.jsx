
import { useState, useEffect, useCallback } from "react";
import { api } from "../api";

const departments = [
  "Engineering",
  "IT Support",
  "Finance",
  "Human Resources",
  "Sales",
  "Marketing",
  "Operations",
];

const emptyForm = {
  name: "",
  department: "Engineering",
  assignedAsset: "",
};

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  const fetchEmployees = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.listEmployees(search);
      setEmployees(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees();
    }, 300);

    return () => clearTimeout(timer);
  }, [fetchEmployees]);

  const openAddModal = () => {
    setEditingEmployee(null);
    setForm(emptyForm);
    setFormError("");
    setShowModal(true);
  };

  const openEditModal = (employee) => {
    setEditingEmployee(employee);
    setForm({
      name: employee.name || "",
      department: employee.department || "Engineering",
      assignedAsset: employee.assigned_asset || "",
    });
    setFormError("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setShowModal(false);
    setEditingEmployee(null);
    setForm(emptyForm);
    setFormError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      setFormError("Employee name is required.");
      return;
    }

    if (!form.department.trim()) {
      setFormError("Department is required.");
      return;
    }

    setFormError("");
    setSubmitting(true);

    const employeeData = {
      name: form.name.trim(),
      department: form.department,
      assigned_asset: form.assignedAsset.trim() || null,
    };

    try {
      if (editingEmployee) {
        await api.updateEmployee(
          editingEmployee.employee_id,
          employeeData
        );
      } else {
        await api.createEmployee(employeeData);
      }

      setShowModal(false);
      setEditingEmployee(null);
      setForm(emptyForm);
      await fetchEmployees();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteEmployee = async (employeeId) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete employee ${employeeId}?`
    );

    if (!confirmed) return;

    try {
      await api.deleteEmployee(employeeId);
      await fetchEmployees();
    } catch (err) {
      alert("Failed to delete employee: " + err.message);
    }
  };

  const total = employees.length;
  const engineering = employees.filter(
    (e) => e.department === "Engineering"
  ).length;
  const itSupport = employees.filter(
    (e) => e.department === "IT Support"
  ).length;
  const financeHR = employees.filter(
    (e) =>
      e.department === "Finance" ||
      e.department === "Human Resources" ||
      e.department === "HR"
  ).length;

  return (
    <div className="flex-1 min-h-screen overflow-auto bg-[#080d18] text-slate-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* HEADER */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-3">
              <span className="text-3xl">👨‍💼</span>
              Employees Directory
            </h1>

            <p className="text-sm text-slate-400 mt-2">
              Module 3 — Manage employee profiles, departments and assigned assets
            </p>
          </div>

          <button
            onClick={openAddModal}
            className="px-5 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition flex items-center gap-2 shadow-lg shadow-blue-900/30"
          >
            <span className="text-lg">+</span>
            Add Employee
          </button>
        </div>

        {/* STATISTICS */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-7">

          <div className="bg-[#111c30] border border-slate-800 rounded-2xl p-5">
            <p className="text-3xl font-bold text-white">{total}</p>
            <p className="text-xs text-slate-400 mt-2">Total Employees</p>
          </div>

          <div className="bg-[#111c30] border border-slate-800 rounded-2xl p-5">
            <p className="text-3xl font-bold text-blue-400">{engineering}</p>
            <p className="text-xs text-slate-400 mt-2">Engineering</p>
          </div>

          <div className="bg-[#111c30] border border-slate-800 rounded-2xl p-5">
            <p className="text-3xl font-bold text-cyan-400">{itSupport}</p>
            <p className="text-xs text-slate-400 mt-2">IT Support</p>
          </div>

          <div className="bg-[#111c30] border border-slate-800 rounded-2xl p-5">
            <p className="text-3xl font-bold text-purple-400">{financeHR}</p>
            <p className="text-xs text-slate-400 mt-2">Finance & HR</p>
          </div>

        </div>

        {/* SEARCH */}
        <div className="relative mb-6">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            🔍
          </span>

          <input
            type="text"
            placeholder="Search by Employee ID, Name, Department or Asset..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#111c30] border border-slate-700 rounded-xl pl-11 pr-12 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20"
          />

          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        {/* TABLE */}
        {loading ? (
          <div className="bg-[#111c30] border border-slate-800 rounded-2xl p-12 text-center text-slate-400">
            Loading employees...
          </div>
        ) : error ? (
          <div className="bg-red-950/40 border border-red-800 rounded-2xl p-6 text-center text-red-400">
            Failed to load employees: {error}
          </div>
        ) : employees.length === 0 ? (
          <div className="bg-[#111c30] border border-slate-800 rounded-2xl p-12 text-center">
            <div className="text-4xl mb-3">👥</div>
            <h3 className="font-semibold text-white">No Employees Found</h3>
            <p className="text-sm text-slate-400 mt-2">
              Add your first employee to build the directory.
            </p>
          </div>
        ) : (
          <div className="bg-[#111c30] border border-slate-800 rounded-2xl overflow-hidden shadow-xl">

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm min-w-[750px]">

                <thead className="bg-[#17243b] text-slate-400 uppercase text-xs">
                  <tr>
                    <th className="px-5 py-4">Employee ID</th>
                    <th className="px-5 py-4">Employee Name</th>
                    <th className="px-5 py-4">Department</th>
                    <th className="px-5 py-4">Assigned Asset</th>
                    <th className="px-5 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-800">
                  {employees.map((emp) => (
                    <tr
                      key={emp.employee_id}
                      className="hover:bg-[#17243b]/60 transition"
                    >
                      <td className="px-5 py-4 font-mono font-semibold text-cyan-400">
                        {emp.employee_id}
                      </td>

                      <td className="px-5 py-4 font-medium text-white">
                        {emp.name}
                      </td>

                      <td className="px-5 py-4">
                        <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                          {emp.department}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {emp.assigned_asset ? (
                          <span className="font-mono text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-cyan-300 border border-slate-700">
                            {emp.assigned_asset}
                          </span>
                        ) : (
                          <span className="text-slate-500 italic text-xs">
                            Not Assigned
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex justify-end gap-2">

                          <button
                            onClick={() => openEditModal(emp)}
                            className="px-3 py-2 rounded-lg text-xs font-semibold text-blue-400 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 transition"
                          >
                            ✏️ Edit
                          </button>

                          <button
                            onClick={() => handleDeleteEmployee(emp.employee_id)}
                            className="px-3 py-2 rounded-lg text-xs font-semibold text-red-400 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 transition"
                          >
                            🗑 Delete
                          </button>

                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

            <div className="px-5 py-3 border-t border-slate-800 text-xs text-slate-500">
              Showing {employees.length} employees
            </div>
          </div>
        )}

        {/* ADD / EDIT MODAL */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">

            <div className="bg-[#111c30] border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl">

              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-white">
                    {editingEmployee ? "Edit Employee" : "Add Employee"}
                  </h2>

                  <p className="text-xs text-slate-400 mt-1">
                    {editingEmployee
                      ? `Update ${editingEmployee.employee_id} details`
                      : "Enter employee information"}
                  </p>
                </div>

                <button
                  onClick={closeModal}
                  disabled={submitting}
                  className="text-slate-400 hover:text-white text-xl disabled:opacity-50"
                >
                  ✕
                </button>
              </div>

              {formError && (
                <div className="mb-5 bg-red-950/50 border border-red-800 text-red-400 text-sm p-3 rounded-xl">
                  {formError}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Employee Name *
                  </label>

                  <input
                    type="text"
                    required
                    placeholder="Enter employee name"
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    className="w-full bg-[#080d18] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Department *
                  </label>

                  <select
                    value={form.department}
                    onChange={(e) =>
                      setForm({ ...form, department: e.target.value })
                    }
                    className="w-full bg-[#080d18] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-blue-500"
                  >
                    {departments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase mb-2">
                    Assigned Asset
                  </label>

                  <input
                    type="text"
                    placeholder="e.g. AST-001 or leave blank"
                    value={form.assignedAsset}
                    onChange={(e) =>
                      setForm({ ...form, assignedAsset: e.target.value })
                    }
                    className="w-full bg-[#080d18] border border-slate-700 rounded-xl px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">

                  <button
                    type="button"
                    onClick={closeModal}
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:bg-slate-800 transition disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition disabled:opacity-50"
                  >
                    {submitting
                      ? "Saving..."
                      : editingEmployee
                        ? "Update Employee"
                        : "Save Employee"}
                  </button>

                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
