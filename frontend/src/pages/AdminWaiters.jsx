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

export default function AdminWaiters() {
  const token = localStorage.getItem("token");
  const role = token ? decodeRole(token) : null;

  const [menuOpen, setMenuOpen] = useState(false);
  const [waiters, setWaiters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  const loadWaiters = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/api/auth/users", { params: { role: "waiter" } });
      setWaiters(res.data);
    } catch {
      setError("Couldn't load waiters.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadWaiters(); }, []);

  const filtered = useMemo(() => {
    return waiters.filter(
      (w) =>
        w.full_name.toLowerCase().includes(search.toLowerCase()) ||
        w.email.toLowerCase().includes(search.toLowerCase())
    );
  }, [waiters, search]);

  const initials = (name) =>
    name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();

  const handleToggleActive = async (waiter) => {
    setTogglingId(waiter.id);
    try {
      await api.patch(`/api/auth/users/${waiter.id}/active`, null, {
        params: { is_active: !waiter.is_active },
      });
      loadWaiters();
    } catch {
      setError("Could not update status.");
    } finally {
      setTogglingId(null);
    }
  };

  const activeCount = waiters.filter((w) => w.is_active).length;

  if (!token || role !== "admin") {
    return <Navigate to="/menu" />;
  }

  return (
    <div className="admin-layout">
      <AdminSidebar
        activeMenuTab=""
        onMenuTabClick={() => {}}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      <main className="admin-content">
        <div className="admin-content-head">
          <div>
            <span className="auth-eyebrow">Staff</span>
            <h1>Waiters</h1>
          </div>
        </div>

        <div className="stat-grid" style={{ maxWidth: 420, marginBottom: 24 }}>
          <div className="stat-card">
            <span className="stat-value">{waiters.length}</span>
            <span className="stat-label">Total Waiters</span>
          </div>
          <div className="stat-card stat-card-success">
            <span className="stat-value">{activeCount}</span>
            <span className="stat-label">Active</span>
          </div>
        </div>

        <input
          className="menu-search"
          style={{ marginBottom: 24, maxWidth: 320 }}
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {error && <div className="auth-alert">{error}</div>}

        {loading ? (
          <p className="menu-empty">Loading waiters…</p>
        ) : filtered.length === 0 ? (
          <p className="menu-empty">No waiters found.</p>
        ) : (
          <div className="customer-list">
            {filtered.map((w) => (
              <div key={w.id} className="customer-row">
                <div className="profile-avatar profile-avatar-lg">{initials(w.full_name)}</div>
                <div className="customer-row-info">
                  <p className="profile-name">{w.full_name}</p>
                  <p className="profile-email">{w.email}</p>
                </div>
                <span className={`menu-badge ${w.is_active ? "badge-in" : "badge-out"}`}>
                  {w.is_active ? "Active" : "Suspended"}
                </span>
                <button
                  className={w.is_active ? "menu-card-delete" : "menu-card-edit"}
                  style={{ marginLeft: 12 }}
                  disabled={togglingId === w.id}
                  onClick={() => handleToggleActive(w)}
                >
                  {togglingId === w.id ? "…" : w.is_active ? "Suspend" : "Activate"}
                </button>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}