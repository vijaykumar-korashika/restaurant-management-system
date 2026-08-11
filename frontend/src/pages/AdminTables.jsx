import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import api from "../api/axios";
import AdminSidebar from "../components/AdminSidebar";

function decodeRole(token) {
  try {
    return JSON.parse(atob(token.split(".")[1])).role;
  } catch {
    return null;
  }
}

const STATUS_OPTIONS = ["available", "occupied", "reserved", "maintenance"];

const statusBadge = {
  available: "badge-in",
  occupied: "badge-out",
  reserved: "badge-out",
  maintenance: "badge-out",
};

export default function AdminTables() {
  const token = localStorage.getItem("token");
  const role = token ? decodeRole(token) : null;
  const isAdmin = role === "admin";

  const [menuOpen, setMenuOpen] = useState(false);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ table_number: "", capacity: "", location: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [updatingId, setUpdatingId] = useState(null);
  const [deletingTable, setDeletingTable] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadTables = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/tables/");
      setTables(res.data);
    } catch {
      setError("Couldn't load tables.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadTables(); }, []);

  const counts = useMemo(() => {
    const base = { available: 0, occupied: 0, reserved: 0, maintenance: 0 };
    tables.forEach((t) => { if (base[t.status] !== undefined) base[t.status] += 1; });
    return { ...base, total: tables.length };
  }, [tables]);

  const filtered = useMemo(() => {
    if (statusFilter === "All") return tables;
    return tables.filter((t) => t.status === statusFilter);
  }, [tables, statusFilter]);

  const handleFormChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleAddTable = async (e) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);
    try {
      await api.post("/api/tables/", {
        ...form,
        capacity: parseInt(form.capacity, 10),
      });
      setForm({ table_number: "", capacity: "", location: "" });
      setShowForm(false);
      loadTables();
    } catch (err) {
      setFormError(err.response?.data?.detail || "Could not add table.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (table, newStatus) => {
    setUpdatingId(table.id);
    try {
      await api.put(`/api/tables/${table.id}`, { status: newStatus });
      loadTables();
    } catch {
      setError("Could not update table status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteTable = async () => {
    setDeleting(true);
    try {
      await api.delete(`/api/tables/${deletingTable.id}`);
      setDeletingTable(null);
      loadTables();
    } catch {
      setError("Could not delete table.");
    } finally {
      setDeleting(false);
    }
  };

  if (!token || !["admin", "waiter"].includes(role)) {
    return <Navigate to="/menu" />;
  }

  return (
    <div className="admin-layout">
      <AdminSidebar activeMenuTab="" onMenuTabClick={() => {}} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />

      <main className="admin-content">
        <div className="admin-content-head">
          <div>
            <span className="auth-eyebrow">Floor Plan</span>
            <h1>Tables</h1>
          </div>
          {isAdmin && (
            <button className="menu-add-btn" onClick={() => setShowForm(!showForm)}>
              {showForm ? "Close" : "+ Add table"}
            </button>
          )}
        </div>

        <div className="stat-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card"><span className="stat-value">{counts.total}</span><span className="stat-label">Total</span></div>
          <div className="stat-card stat-card-success"><span className="stat-value">{counts.available}</span><span className="stat-label">Available</span></div>
          <div className="stat-card stat-card-danger"><span className="stat-value">{counts.occupied}</span><span className="stat-label">Occupied</span></div>
          <div className="stat-card"><span className="stat-value">{counts.reserved}</span><span className="stat-label">Reserved</span></div>
          <div className="stat-card"><span className="stat-value">{counts.maintenance}</span><span className="stat-label">Maintenance</span></div>
        </div>

        {isAdmin && showForm && (
          <form className="menu-form" onSubmit={handleAddTable}>
            {formError && <div className="auth-alert">{formError}</div>}
            <div className="menu-form-grid">
              <input name="table_number" placeholder="Table number (e.g. T-01)" value={form.table_number} onChange={handleFormChange} required />
              <input name="capacity" type="number" min="1" placeholder="Seating capacity" value={form.capacity} onChange={handleFormChange} required />
              <input name="location" placeholder="Location (e.g. Patio, Main Hall)" value={form.location} onChange={handleFormChange} />
            </div>
            <button type="submit" className="auth-submit" disabled={submitting} style={{ maxWidth: 200 }}>
              {submitting ? "Saving…" : "Save table"}
            </button>
          </form>
        )}

        <div className="menu-categories" style={{ marginBottom: 24 }}>
          {["All", ...STATUS_OPTIONS].map((s) => (
            <button
              key={s}
              className={`chip ${statusFilter === s ? "chip-active" : ""}`}
              onClick={() => setStatusFilter(s)}
            >
              {s === "All" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {error && <div className="auth-alert">{error}</div>}

        {loading ? (
          <p className="menu-empty">Loading tables…</p>
        ) : filtered.length === 0 ? (
          <p className="menu-empty">No tables in this status.</p>
        ) : (
          <div className="menu-grid">
            {filtered.map((table) => (
              <div key={table.id} className="menu-card">
                <div className="menu-card-top">
                  <span className="menu-card-category">{table.location || "Unassigned"}</span>
                  <span className={`menu-badge ${statusBadge[table.status]}`}>{table.status}</span>
                </div>
                <h3>Table {table.table_number}</h3>
                <p className="menu-card-desc">Seats {table.capacity}</p>

                <select
                  className="table-status-select"
                  value={table.status}
                  disabled={updatingId === table.id}
                  onChange={(e) => handleStatusChange(table, e.target.value)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>

                {isAdmin && (
                  <div className="menu-card-actions">
                    <button className="menu-card-delete" onClick={() => setDeletingTable(table)}>Remove</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>

      {deletingTable && (
        <div className="modal-overlay" onClick={() => setDeletingTable(null)}>
          <div className="modal-box modal-box-small" onClick={(e) => e.stopPropagation()}>
            <h2>Remove Table {deletingTable.table_number}?</h2>
            <p className="modal-warning">This can't be undone.</p>
            <div className="modal-actions">
              <button className="navbar-logout" onClick={() => setDeletingTable(null)}>Cancel</button>
              <button className="menu-card-delete-confirm" onClick={handleDeleteTable} disabled={deleting}>
                {deleting ? "Removing…" : "Remove"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}